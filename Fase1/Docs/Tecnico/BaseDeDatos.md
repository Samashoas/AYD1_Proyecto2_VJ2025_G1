### 📋 INFO_USUARIOS
| Campo     | Tipo de Dato                 | Llave Foránea |
|-----------|------------------------------|----------------|
| id        | INT AUTO_INCREMENT PRIMARY KEY |                |
| telefono  | VARCHAR(15) NOT NULL         |                |
| correo    | VARCHAR(50) NOT NULL UNIQUE  |                |
| pass      | VARCHAR(100) NOT NULL UNIQUE |                |

### 📋 USUARIOS
| Campo           | Tipo de Dato                   | Llave Foránea               |
|-----------------|--------------------------------|-----------------------------|
| id              | INT AUTO_INCREMENT PRIMARY KEY |                             |
| nombre          | VARCHAR(50) NOT NULL           |                             |
| apellido        | VARCHAR(50) NOT NULL           |                             |
| cui             | BIGINT NOT NULL UNIQUE         |                             |
| genero          | VARCHAR(10) NOT NULL           |                             |
| direccion       | TEXT NOT NULL                  |                             |
| fecha_nacimiento| DATE                           |                             |
| id_InfoUsuario  | INT NOT NULL                   | REFERENCES INFO_USUARIOS(id) |
| estado          | BOOLEAN DEFAULT TRUE           |                             |

### 📋 GIRO_NEGOCIO
| Campo        | Tipo de Dato                 | Llave Foránea |
|--------------|------------------------------|----------------|
| id           | INT AUTO_INCREMENT PRIMARY KEY |                |
| tipo_negocio | VARCHAR(50) NOT NULL         |                |

### 📋 EMPRESA
| Campo          | Tipo de Dato                   | Llave Foránea              |
|----------------|--------------------------------|----------------------------|
| id             | INT AUTO_INCREMENT PRIMARY KEY |                            |
| nombre         | VARCHAR(100) NOT NULL          |                            |
| nit            | BIGINT NOT NULL UNIQUE         |                            |
| direccion      | TEXT NOT NULL                  |                            |
| correo         | VARCHAR(50) NOT NULL UNIQUE    |                            |
| pass           | VARCHAR(100) NOT NULL UNIQUE   |                            |
| id_GiroNegocio | INT NOT NULL                   | REFERENCES GIRO_NEGOCIO(id)|
| aceptado       | BOOLEAN DEFAULT FALSE          |                            |
| estado         | BOOLEAN DEFAULT TRUE           |                            |

### 📋 TIPO_CONTRATO
| Campo     | Tipo de Dato                   | Llave Foránea |
|-----------|--------------------------------|----------------|
| id        | INT AUTO_INCREMENT PRIMARY KEY |                |
| contrato  | VARCHAR(15) NOT NULL           |                |

### 📋 JORNADA_LABORAL
| Campo    | Tipo de Dato                   | Llave Foránea |
|----------|--------------------------------|----------------|
| id       | INT AUTO_INCREMENT PRIMARY KEY |                |
| jornada  | VARCHAR(15) NOT NULL           |                |

### 📋 MODALIDAD_TRABAJO
| Campo     | Tipo de Dato                   | Llave Foránea |
|-----------|--------------------------------|----------------|
| id        | INT AUTO_INCREMENT PRIMARY KEY |                |
| modalidad | VARCHAR(15) NOT NULL           |                |

### 📋 EMPLEO
| Campo              | Tipo de Dato                   | Llave Foránea                        |
|--------------------|--------------------------------|--------------------------------------|
| id                 | INT AUTO_INCREMENT PRIMARY KEY |                                      |
| nombre_puesto      | VARCHAR(50) NOT NULL           |                                      |
| sueldo             | DECIMAL(16,2) NOT NULL         |                                      |
| descripccion       | TEXT NOT NULL                  |                                      |
| id_TipoContrato    | INT NOT NULL                   | REFERENCES TIPO_CONTRATO(id)         |
| id_JornadaLaboral  | INT NOT NULL                   | REFERENCES JORNADA_LABORAL(id)       |
| id_ModalidadTrabajo| INT NOT NULL                   | REFERENCES MODALIDAD_TRABAJO(id)     |

### 📋 REQUERIMIENTOS
| Campo         | Tipo de Dato                   | Llave Foránea |
|---------------|--------------------------------|----------------|
| id            | INT AUTO_INCREMENT PRIMARY KEY |                |
| requerimiento | VARCHAR(50) NOT NULL           |                |

### 📋 EMPLEO_REQUERIMINETO
| Campo           | Tipo de Dato                   | Llave Foránea                     |
|-----------------|--------------------------------|-----------------------------------|
| id              | INT AUTO_INCREMENT PRIMARY KEY |                                   |
| id_empleo       | INT NOT NULL                   | REFERENCES EMPLEO(id)             |
| id_requerimiento| INT NOT NULL                   | REFERENCES REQUERIMIENTOS(id)     |

### 📋 APLICACION_EMPLEO
| Campo            | Tipo de Dato                                                        | Llave Foránea                          |
|------------------|---------------------------------------------------------------------|----------------------------------------|
| id               | INT AUTO_INCREMENT PRIMARY KEY                                      |                                        |
| id_aplicante     | INT NOT NULL                                                        | REFERENCES USUARIOS(id)                |
| id_puesto        | INT NOT NULL                                                        | REFERENCES EMPLEO_REQUERIMINETO(id)    |
| FechaAplicacion  | DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP                         |                                        |
| cv_aplicante     | MEDIUMBLOB NOT NULL                                                 |                                        |
| EstadoCV         | ENUM('no visto', 'visto') NOT NULL DEFAULT 'no visto'              |                                        |
| EstadoAplicacion | ENUM('en proceso', 'finalista', 'cancelado', 'Finalizado') NOT NULL |                                        |
