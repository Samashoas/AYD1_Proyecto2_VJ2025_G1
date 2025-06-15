-- Crear la tabla usuarios
CREATE TABLE IF NOT EXISTS INFO_USUARIOS (
    id INT AUTO_INCREMENT PRIMARY KEY,
    telefono VARCHAR(15) NOT NULL,
    correo VARCHAR(50) NOT NULL, CHECK (correo REGEXP '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$'),
    pass VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS USUARIOS(
	id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL,
    apellido VARCHAR(50) NOT NULL,
    cui BIGINT NOT NULL, CHECK(LENGTH(CUI) = 13),
    genero VARCHAR(10) NOT NULL, CHECK(genero IN('hombre','mujer','trastorno')),
    direccion TEXT NOT NULL,
    fecha_nacimiento DATE,
    id_InfoUsuario INT NOT NULL, FOREIGN KEY (id_InfoUsuario) REFERENCES INFO_USUARIOS(id)
);
