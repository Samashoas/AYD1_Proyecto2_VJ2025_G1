# Requerimientos Funcionales

1. El sistema debe permitir el registro de usuarios con los siguientes datos: nombre, apellidos, CUI, género, dirección, teléfono, fecha de nacimiento, correo electrónico y contraseña segura.
2. El sistema debe permitir el registro de empresas con los siguientes datos: nombre, NIT, dirección, teléfono, giro de negocio, correo electrónico y contraseña segura.
3. El sistema debe permitir a los usuarios iniciar sesión con su correo y contraseña.
4. El sistema debe permitir a las empresas iniciar sesión únicamente si han sido previamente aprobadas por el administrador.
5. El sistema debe permitir al administrador iniciar sesión con usuario y contraseña, y luego subir un archivo `.ayd1` para segunda autenticación.
6. El sistema debe permitir al administrador aprobar o rechazar empresas registradas.
7. El sistema debe permitir al administrador visualizar empresas aceptadas y dar de baja a cualquiera.
8. El sistema debe permitir al administrador visualizar usuarios registrados y dar de baja a cualquiera.
9. El sistema debe permitir al administrador generar reportes de uso de la plataforma.
10. El sistema debe permitir a los usuarios visualizar las ofertas de trabajo activas en la página principal.
11. El sistema debe permitir a los usuarios buscar empleos por área mediante texto o un ComboBox.
12. El sistema debe permitir a los usuarios visualizar el detalle completo de una oferta de empleo.
13. El sistema debe permitir a los usuarios aplicar a una oferta de empleo cargando su CV en formato PDF.
14. El sistema debe permitir a los usuarios ver el listado de empleos a los que ha aplicado.
15. El sistema debe permitir a los usuarios eliminar su candidatura de una postulación.
16. El sistema debe permitir a las empresas visualizar todas las aplicaciones recibidas por sus ofertas de empleo.
17. El sistema debe permitir a las empresas revisar los CVs recibidos, cambiar el estado de la aplicación a “CV visto”, “Finalista” o “Proceso finalizado”.
18. El sistema debe permitir a las empresas enviar correos electrónicos a los finalistas con instrucciones para entrevistas.
19. El sistema debe permitir a las empresas publicar nuevas ofertas laborales.
20. El sistema debe permitir a las empresas ver el historial de publicaciones laborales (activas, finalizadas, canceladas).

# Requerimientos No Funcionales

1. El sistema debe asegurar la confidencialidad de las contraseñas usando un algoritmo de encriptación robusto.
2. El sistema debe estar disponible 24/7 con una disponibilidad mínima del 99.5%.
3. El sistema debe enviar correos electrónicos de forma automática en eventos importantes (registro exitoso, aplicación finalista).
4. El sistema debe tener tiempos de respuesta menores a 2 segundos por operación en condiciones normales.
5. El sistema debe estar protegido contra inyecciones SQL, ataques CSRF y XSS.
6. El sistema debe permitir la escalabilidad horizontal para soportar un aumento de usuarios y empresas.
7. El sistema debe estar desarrollado con una arquitectura basada en componentes y servicios desacoplados.
8. El sistema debe contar con logs de errores y auditoría para el seguimiento de eventos críticos.
9. El sistema debe ofrecer una interfaz web intuitiva, accesible desde navegadores modernos y dispositivos móviles.
10. El sistema debe validar los formatos y restricciones de los datos ingresados en los formularios antes de procesarlos.
