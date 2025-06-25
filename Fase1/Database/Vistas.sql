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
WHERE u.estado = TRUE;

-- Empleos regisrados
CREATE OR REPLACE VIEW vw_empleos_registrados AS
SELECT 
    e.id AS id_empleo,
    e.nombre_puesto,
    e.sueldo,
    e.descripccion,
    tc.contrato AS tipo_contrato,
    jl.jornada AS jornada_laboral,
    mt.modalidad AS modalidad_trabajo,
    emp.nombre AS empresa,
    emp.correo AS correo_empresa,
    at.area_trabajo,
    GROUP_CONCAT(r.requerimiento SEPARATOR ', ') AS requerimientos
FROM EMPLEO e
JOIN TIPO_CONTRATO tc ON e.id_TipoContrato = tc.id
JOIN JORNADA_LABORAL jl ON e.id_JornadaLaboral = jl.id
JOIN MODALIDAD_TRABAJO mt ON e.id_ModalidadTrabajo = mt.id
JOIN EMPRESA emp ON e.id_Empresa = emp.id
JOIN AREA_TRABAJO at ON e.id_AreaTrabajo = at.id
LEFT JOIN EMPLEO_REQUERIMINETO er ON e.id = er.id_empleo
LEFT JOIN REQUERIMIENTOS r ON er.id_requerimiento = r.id
GROUP BY e.id;


