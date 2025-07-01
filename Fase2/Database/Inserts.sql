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
('Primaria'),
('Secundaria'),
('Bachillerato'),
('Universitario'),
('0 años de experiencia'),
('2 años de experiencia'),
('5 años de experiencia'),
('10 años de experiencia'),
('Español'),
('Inglés'),
('Español e Inglés'),
('18-20'),
('21-30'),
('31-40'),
('41-50');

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

INSERT INTO CATEGORIAS_REPORTES_EMPRESAS (categoria) VALUES 
('Acoso laboral'),
('Discriminación'),
('Fraude o estafa'),
('Incumplimiento de contrato'),
('Ambiente tóxico'),
('Trabajo no remunerado'),
('Ofertas engañosas'),
('Falsificación de información'),
('Explotación laboral'),
('Otro');

INSERT INTO CATEGORIA_REPORTE_USUARIOS (categoria) VALUES 
('Comportamiento inapropiado'),
('Lenguaje ofensivo'),
('Acoso'),
('Suplantación de identidad'),
('Spam'),
('Contenido falso'),
('Conducta sospechosa'),
('Violación de términos'),
('Discriminación'),
('Otro');
