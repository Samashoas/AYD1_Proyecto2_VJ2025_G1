DELIMITER //
-- Registros
CREATE PROCEDURE sp_register_new_user(
    IN p_telefono VARCHAR(15),
    IN p_correo VARCHAR(50),
    IN p_pass VARCHAR(100),
    IN p_nombre VARCHAR(50),
    IN p_apellido VARCHAR(50),
    IN p_cui BIGINT,
    IN p_genero VARCHAR(10),
    IN p_direccion TEXT,
    IN p_fecha_nacimiento DATE 
)
BEGIN 
	-- Insertar info de usuarios
    INSERT INTO INFO_USUARIOS(telefono, correo, passw)
    VALUES (p_telefono, p_correo, p_pass);
    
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
		INSERT INTO EMPRESA(nombre, nit, direccion, telefono, correo, passw, id_GiroNegocio)
		VALUES (p_nombre, p_nit, p_direccion, p_telefono, p_correo, p_pass, p_IDGiro);
	END IF;
END;
//
/*
CREATE PROCEDURE sp_new_job(
	
)
*/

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
		WHERE id = p_IdEmpresa = TRUE;
	END IF;
END;
//

CREATE PROCEDURE sp_delete_user(
	IN p_IdUsuario INT 
)
BEGIN
	DECLARE v_exists INT;
    
    SELECT COUNT(*) INTO v_exists
    FROM EMPRESA
    WHERE id = p_IdUsuario;
    
    IF v_exists = 0 THEN
		SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'El usuario no existe';
	ELSE
		UPDATE USUARIOS
		SET estado = FALSE
		WHERE id = p_IdUsuario = TRUE;
	END IF;
END;
//
DELIMITER ;