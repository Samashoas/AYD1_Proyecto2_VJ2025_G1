-- Lista de empresas no aceptadas
CREATE VIEW vw_NON_accepted_companies AS
SELECT 
	e.id, e.nombre, e.nit, e.correo, e.direccion, g.tipo_negocio
FROM EMPRESA e
JOIN GIRO_NEGOCIO g ON  e.id_GiroNegocio = g.id
WHERE e.aceptado = FALSE AND e.estado = TRUE;

-- Lista de empresaas aceptadas
CREATE VIEW vw_accepted_companies AS
SELECT 
	e.id, e.nombre, e.nit, e.correo, e.direccion, g.tipo_negocio
FROM EMPRESA e
JOIN GIRO_NEGOCIO g ON  e.id_GiroNegocio = g.id
WHERE e.aceptado = TRUE AND e.estado = TRUE;

-- Lista de usuarios registrados
CREATE VIEW vw_registered_users AS
SELECT
	u.id, u.nombre, u.apellido, u.cui, u.genero, u.direccion, u.fecha_nacimiento, iu.telefono, iu.correo, iu.passw
FROM USUARIOS u
JOIN INFO_USUARIOS iu ON u.id_InfoUsuario = iu.id
WHERE u.estado = TRUE

