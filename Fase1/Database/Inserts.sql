/* Los inserts que se encuentran en este archivo nos informacion escencial para las siguientes tablas*/
-- GIRO DE NEGOCIO 
INSERT INTO TIPO_CONTRATO (contrato) VALUES 
('indefinido'),
('temporal');

INSERT INTO JORNADA_LABORAL (jornada) VALUES
('timpo completo'),
('medio tiempo');

INSERT INTO MODALIDAD_TRABAJO (modalidad) VALUES
('presencial'),
('remoto'),
('hibrido');
 
INSERT INTO GIRO_NEGOCIO (tipo_negocio) VALUES 
('Restaurante'),
('Tienda de Ropa'),
('Papelería'),
('Farmacia'),
('Ferretería'),
('Supermercado'),
('Panadería'),
('Finanzas'),
('Estética/Salón de Belleza'),
('Tienda de Electrónica'),
('Librería'),
('Tienda de Mascotas'),
('Centro de Copiado'),
('Venta de Celulares'),
('Agencia de Viajes');

INSERT INTO REQUERIMIENTOS (requerimiento) 
VALUES 
('Primaria completa'),
('2 años en el área'),
('Español e Inglés'),
('22 a 40 años'),
('Título universitario');

INSERT INTO AREA_TRABAJO (area_trabajo)
VALUES
('IT'),
('FINANZAS'),
('RECURSOS HUMANOS'),
('VENTAS'),
('MARKETING'),
('OPERACIONES'),
('LOGÍSTICA'),
('ATENCIÓN AL CLIENTE'),
('DESARROLLO DE SOFTWARE'),
('ADMINISTRACIÓN'),
('COMPRAS'),
('SISTEMAS'),
('LEGAL');