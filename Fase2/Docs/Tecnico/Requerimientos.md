# ✅ Requerimientos Funcionales

1. El sistema debe permitir el registro de usuarios con los siguientes datos: nombre, apellidos, CUI, género, dirección, teléfono, fecha de nacimiento, correo electrónico y contraseña segura.
2. El sistema debe permitir el registro de empresas con los siguientes datos: nombre, NIT, dirección, teléfono, giro de negocio, correo electrónico y contraseña segura.
3. El sistema debe permitir a los usuarios iniciar sesión con su correo y contraseña.
4. El sistema debe permitir a las empresas iniciar sesión únicamente si han sido previamente aprobadas por el administrador.
5. El sistema debe permitir al administrador iniciar sesión con usuario y contraseña, y luego subir un archivo `.ayd1` para segunda autenticación.
6. El sistema debe permitir al administrador aprobar o rechazar empresas registradas.
7. El sistema debe permitir al administrador visualizar empresas aceptadas, editar su información (excepto correo) y dar de baja a cualquiera.
8. El sistema debe permitir al administrador visualizar usuarios registrados, editar su información (excepto correo) y dar de baja a cualquiera.
9. El sistema debe permitir al administrador generar reportes de uso de la plataforma y exportarlos en PDF.
10. El sistema debe permitir al administrador ver reportes realizados por usuarios hacia empresas (categoría, motivo) y decidir si aceptarlos o rechazarlos.
11. El sistema debe permitir al administrador ver reportes realizados por empresas hacia usuarios (categoría, motivo) y decidir si aceptarlos o rechazarlos.
12. El sistema debe permitir al administrador ver la calificación promedio de empresas activas.
13. El sistema debe permitir a los usuarios visualizar las ofertas de trabajo activas en la página principal.
14. El sistema debe permitir a los usuarios buscar empleos por área mediante texto o ComboBox, así como por filtros adicionales: fecha, lugar, jornada, modalidad.
15. El sistema debe permitir a los usuarios visualizar el detalle completo de una oferta de empleo.
16. El sistema debe permitir a los usuarios aplicar a una oferta de empleo cargando su CV en formato PDF.
17. El sistema debe permitir a los usuarios ver el listado de empleos a los que ha aplicado y su estado ("Postulado", "CV Visto", "Finalista", "Proceso Finalizado").
18. El sistema debe permitir a los usuarios eliminar su candidatura de una postulación.
19. El sistema debe permitir a los usuarios calificar empresas después de haber finalizado el proceso (solo si el estado es "Finalista" o "Proceso Finalizado").
20. El sistema debe permitir a los usuarios ver calificaciones y opiniones de otros sobre las empresas.
21. El sistema debe permitir a los usuarios reportar a empresas luego de finalizar un proceso.
22. El sistema debe permitir a los usuarios imprimir una oferta de empleo en PDF con los datos relevantes.
23. El sistema debe permitir a los usuarios actualizar su perfil (excepto el correo).
24. El sistema debe permitir a los usuarios ver las empresas activas y sus ofertas.
25. El sistema debe permitir a las empresas ver todas las aplicaciones recibidas para sus ofertas.
26. El sistema debe permitir a las empresas ver los CVs y cambiar el estado de la aplicación a "CV visto", "Finalista" o "Proceso Finalizado".
27. El sistema debe permitir a las empresas enviar correos automáticos a los finalistas.
28. El sistema debe permitir a las empresas publicar nuevas ofertas laborales, marcarlas como urgentes y estas deben destacarse.
29. El sistema debe permitir a las empresas ver el historial de publicaciones laborales (activas, finalizadas, canceladas).
30. El sistema debe permitir a las empresas editar su perfil (excepto el correo).
31. El sistema debe permitir a las empresas editar sus ofertas (una sola vez) sin afectar aplicaciones existentes.
32. El sistema debe permitir a las empresas filtrar sus ofertas por fecha, jornada, modalidad.
33. El sistema debe permitir a las empresas finalizar un proceso y notificar por correo a los candidatos descartados.
34. El sistema debe permitir a las empresas reportar a usuarios con un formulario de categoría y motivo.
35. El sistema debe permitir la recuperación de contraseña mediante token enviado por correo electrónico.
36. El sistema debe validar el correo electrónico de usuarios y empresas mediante un token al primer inicio de sesión.
37. El sistema debe permitir al administrador ver estadísticas como "Empresas con más ofertas", "Áreas más buscadas", etc.

---

# ✅ Requerimientos No Funcionales

1. El sistema debe asegurar la confidencialidad de las contraseñas usando un algoritmo de encriptación robusto.
2. El sistema debe estar disponible 24/7 con una disponibilidad mínima del 99.5%.
3. El sistema debe enviar correos electrónicos automáticos en eventos importantes (registro, confirmación, finalistas, cierre de procesos).
4. El sistema debe tener tiempos de respuesta menores a 2 segundos por operación en condiciones normales.
5. El sistema debe estar protegido contra inyecciones SQL, ataques CSRF y XSS.
6. El sistema debe permitir la escalabilidad horizontal para soportar un aumento de usuarios y empresas.
7. El sistema debe estar desarrollado con una arquitectura basada en componentes y servicios desacoplados.
8. El sistema debe contar con logs de errores y auditoría para el seguimiento de eventos críticos.
9. El sistema debe ofrecer una interfaz web intuitiva, accesible desde navegadores modernos y dispositivos móviles.
10. El sistema debe validar los formatos y restricciones de los datos ingresados en los formularios antes de procesarlos.
11. El sistema debe contar con pruebas unitarias para las funcionalidades principales.
12. El sistema debe contar con pruebas E2E para validar flujos completos de interacción.
13. El backend debe integrarse a un pipeline CI/CD que compile, pruebe y despliegue automáticamente.
14. El sistema debe estar dockerizado para asegurar la portabilidad y compatibilidad entre entornos.
15. El sistema debe ejecutarse completamente en una máquina virtual con servicios desplegados vía Docker.
16. El sistema debe utilizar versionamiento semántico y commits convencionales para facilitar el mantenimiento del código.
