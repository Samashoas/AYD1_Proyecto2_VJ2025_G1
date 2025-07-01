DELIMITER //
-- Registros
CREATE PROCEDURE sp_register_new_user(
    IN p_telefono VARCHAR(15),
    IN p_correo VARCHAR(50),
    IN p_pass VARCHAR(100),
    IN p_foto MEDIUMBLOB,
    IN p_dpi MEDIUMBLOB,
    IN p_nombre VARCHAR(50),
    IN p_apellido VARCHAR(50),
    IN p_cui BIGINT,
    IN p_genero VARCHAR(10),
    IN p_direccion TEXT,
    IN p_fecha_nacimiento DATE 
)
BEGIN 
	-- Insertar info de usuarios
    INSERT INTO INFO_USUARIOS(telefono, correo, passw, foto, dpi)
    VALUES (p_telefono, p_correo, p_pass, p_foto, p_dpi);
    
    -- Insertar usuarios
    INSERT INTO USUARIOS(nombre, apellido, cui, genero, direccion, fecha_nacimiento, id_InfoUsuario)
    VALUES (p_nombre, p_apellido, p_cui, p_genero, p_direccion, p_fecha_nacimiento, LAST_INSERT_ID());
END;
//

CREATE PROCEDURE sp_register_new_company(
	IN p_nombre VARCHAR(100),
    IN P_nit BIGINT,
    IN p_direccion TEXT,
    IN P_correo VARCHAR(50),
    IN p_pass VARCHAR(100),
    IN p_foto MEDIUMBLOB,
    IN p_IdGiro INT,
    IN p_telefono VARCHAR(15)
)
BEGIN
	DECLARE v_count INT;
    -- Verificar si existe el ID del giro de negocio
    SELECT COUNT(*) INTO v_count
    FROM GIRO_NEGOCIO
    WHERE id = p_IdGiro;
    
    IF v_count = 0 THEN
		SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'El id del giro de negocio no existe';
	ELSE
		INSERT INTO EMPRESA(nombre, nit, direccion, telefono, correo, passw, foto, id_GiroNegocio)
		VALUES (p_nombre, p_nit, p_direccion, p_telefono, p_correo, p_pass, p_foto, p_IDGiro);
	END IF;
END;
//

-- Crear un nuevo empleo
CREATE PROCEDURE sp_register_new_job(
    IN p_nombre_puesto VARCHAR(50),
    IN p_sueldo DECIMAL(16,2),
    IN p_descripccion TEXT,
    IN p_id_TipoContrato INT,
    IN p_id_JornadaLaboral INT,
    IN p_id_ModalidadTrabajo INT,
    IN p_id_Empresa INT,
    IN p_id_AreaTrabajo INT,
    IN p_requerimientos TEXT -- Requerimientos separados por coma (por ejemplo: '1,3,5')
)
BEGIN
    DECLARE v_empleo_id INT;
    DECLARE v_requerimiento_id INT;
    DECLARE done INT DEFAULT FALSE;
    DECLARE requerimiento_cursor CURSOR FOR 
        SELECT CAST(TRIM(SUBSTRING_INDEX(SUBSTRING_INDEX(p_requerimientos, ',', numbers.n), ',', -1)) AS UNSIGNED) AS id
        FROM (
            SELECT 1 AS n UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION 
            SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9 UNION SELECT 10
        ) AS numbers
        WHERE numbers.n <= 1 + LENGTH(p_requerimientos) - LENGTH(REPLACE(p_requerimientos, ',', ''));

    DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = TRUE;

    -- Insertar en EMPLEO
    INSERT INTO EMPLEO (
        nombre_puesto, sueldo, descripccion,
        id_TipoContrato, id_JornadaLaboral, id_ModalidadTrabajo,
        id_Empresa, id_AreaTrabajo
    )
    VALUES (
        p_nombre_puesto, p_sueldo, p_descripccion,
        p_id_TipoContrato, p_id_JornadaLaboral, p_id_ModalidadTrabajo,
        p_id_Empresa, p_id_AreaTrabajo
    );

    SET v_empleo_id = LAST_INSERT_ID();

    -- Insertar los requerimientos asociados
    OPEN requerimiento_cursor;

    leer_loop: LOOP
        FETCH requerimiento_cursor INTO v_requerimiento_id;
        IF done THEN
            LEAVE leer_loop;
        END IF;

        INSERT INTO EMPLEO_REQUERIMINETO (id_empleo, id_requerimiento)
        VALUES (v_empleo_id, v_requerimiento_id);
    END LOOP;

    CLOSE requerimiento_cursor;
END;
//

-- Aplicar al empleo
CREATE PROCEDURE sp_registrar_aplicacion_empleo (
    IN p_id_aplicante INT,
    IN p_id_puesto INT,
    IN p_cv_aplicante MEDIUMBLOB
)
BEGIN
    DECLARE v_count INT;

    -- Verificar que el aplicante exista
    SELECT COUNT(*) INTO v_count
    FROM USUARIOS
    WHERE id = p_id_aplicante;

    IF v_count = 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'El aplicante no existe';
    END IF;

    -- Verificar que el puesto exista
    SELECT COUNT(*) INTO v_count
    FROM EMPLEO_REQUERIMINETO
    WHERE id = p_id_puesto;

    IF v_count = 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'El puesto (requerimiento) no existe';
    END IF;

    -- Insertar la aplicación
    INSERT INTO APLICACION_EMPLEO (
        id_aplicante,
        id_puesto,
        cv_aplicante,
        EstadoCV,
        EstadoAplicacion
    )
    VALUES (
        p_id_aplicante,
        p_id_puesto,
        p_cv_aplicante,
        'no visto',
        'en proceso'
    );
END;

-- Cambios de estado
CREATE PROCEDURE sp_accept_company(
	IN p_IdEmpresa INT,
    IN p_aceptar INT
)
BEGIN
	DECLARE v_exists INT;
    -- Verificar que exista la emrpesa
    SELECT COUNT(*) INTO v_exists
    FROM EMPRESA
    WHERE id = p_IdEmpresa;
    
    IF v_exists = 0 THEN
		SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'La empresa no existe';
	ELSE
		UPDATE EMPRESA
        SET aceptado = p_aceptar
        WHERE id = p_IdEmpresa;
	END IF;
END;
//

-- dar de baja
CREATE PROCEDURE sp_delete_company(
	IN p_IdEmpresa INT 
)
BEGIN
	DECLARE v_exists INT;
    
    SELECT COUNT(*) INTO v_exists
    FROM EMPRESA
    WHERE id = p_IdEmpresa;
    
    IF v_exists = 0 THEN
		SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'La empresa no existe';
	ELSE
		UPDATE EMPRESA
		SET estado = FALSE
		WHERE id = p_IdEmpresa;
	END IF;
END;
//

CREATE PROCEDURE sp_delete_user(
	IN p_IdUsuario INT 
)
BEGIN
	DECLARE v_exists INT;
    
    SELECT COUNT(*) INTO v_exists
    FROM USUARIOS
    WHERE id = p_IdUsuario;
    
    IF v_exists = 0 THEN
		SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'El usuario no existe';
	ELSE
		UPDATE USUARIOS
		SET estado = FALSE
		WHERE id = p_IdUsuario;
	END IF;
END;
//
DELIMITER ;