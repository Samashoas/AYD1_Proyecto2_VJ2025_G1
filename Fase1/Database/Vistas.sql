CREATE VIEW vw_NON_accepted_companies AS
SELECT 
	e.id, e.nombre, e.nit, e.correo, e.direccion, g.tipo_negocio
FROM EMPRESA e
JOIN GIRO_NEGOCIO g ON  e.id_GiroNegocio = g.id
WHERE e.aceptado = FALSE AND e.estado = TRUE;

CREATE VIEW vw_accepted_companies AS
SELECT 
	e.id, e.nombre, e.nit, e.correo, e.direccion, g.tipo_negocio
FROM EMPRESA e
JOIN GIRO_NEGOCIO g ON  e.id_GiroNegocio = g.id
WHERE e.aceptado = TRUE AND e.estado = TRUE;