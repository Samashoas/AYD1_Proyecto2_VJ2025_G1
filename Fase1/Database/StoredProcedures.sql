DELIMITER //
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
    INSERT INTO INFO_USUARIOS(telefono, correo, pass)
    VALUES (p_telefono, p_correo, p_pass);
    
    -- Insertar usuarios
    INSERT INTO USUARIOS(nombre, apellido, cui, genero, direccion, fecha_nacimiento, id_InfoUsuario)
    VALUES (p_nombre, p_apellido, p_cui, p_genero, p_direccion, p_fecha_nacimiento, LAST_INSERT_ID());
END;
//
DELIMITER ;