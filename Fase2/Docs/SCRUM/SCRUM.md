# Evaluación del Equipo de Desarrollo por el Scrum Master

El Scrum Master ha realizado una evaluación del desempeño del equipo de desarrollo, considerando criterios como cumplimiento de tareas, colaboración, comunicación, calidad del código y compromiso con el proyecto.

| Nombre                        | Rol               | Calificación (1-100) | Observaciones                                           |
|-------------------------------|-------------------|----------------------|--------------------------------------------------------|
| Juan Pablo Samayoa Ruiz       | Desarrollador     | 95                   | Excelente rendimiento y proactividad en las tareas.    |
| Luis Antonio Castro Padilla   | Desarrollador     | 92                   | Buena colaboración y enfoque en soluciones.            |
| José Daniel Hernandez Guzman  | Desarrollador     | 88                   | Participativo, cumplió con sus responsabilidades.      |

## Link Kanban
[Tablero Kanban del Proyecto](https://ingenieria-team-vjd46usw.atlassian.net/jira/software/projects/PAGU/boards/34?atlOrigin=eyJpIjoiZmZjYjk0YjVhYjM2NDFlMzk0NTJiN2EzZjZkMzI0YWMiLCJwIjoiaiJ9)


### Kanban 1
![Kanban 1](./img/Kanban1.png)

### Kanban 2
![Kanban 2](./img/Kanban2.png)

### Kanban 3
![Kanban 3](./img/Kanban3.png)

### Kanban 4
![Kanban 1](./img/Kanban4.png)

### Kanban 5
![Kanban 2](./img/Kanban5.png)

### Kanban 6
![Kanban 3](./img/Kanban6.png)

## Evaluación del Equipo de Desarrollo por el Scrum Master Fase 2

| Nombre                        | Rol               | Calificación (1-100) | Observaciones                                           |
|-------------------------------|-------------------|----------------------|--------------------------------------------------------|
| Juan Pablo Samayoa Ruiz       | Desarrollador     | 95                   | Excelente rendimiento y proactividad en las tareas.    |
| Luis Antonio Castro Padilla   | Desarrollador     | 95                   | Buena colaboración y enfoque en soluciones.            |
| José Daniel Hernandez Guzman  | Desarrollador     | 69                   | Auto Sabotaje                                          |

## Link Kanban
[Tablero Kanban del Proyecto](https://ingenieria-team-vjd46usw.atlassian.net/jira/software/projects/PAGU/boards/34?atlOrigin=eyJpIjoiZmZjYjk0YjVhYjM2NDFlMzk0NTJiN2EzZjZkMzI0YWMiLCJwIjoiaiJ9)

### Kanban 1 - Daily 1
![Kanban 1](./img/Kanban1F2.png)

Actividades:
1. Se definieron los roles del equipo y se asignaron tareas iniciales según el Product Backlog.
2. El desarrollador backend configuró el entorno Flask e inició la conexión con MySQL alojado en RDS de AWS.
3. El desarrollador frontend generó la estructura base con Vite + React y configuró TailwindCSS.
4. Se creó el repositorio en GitLab, se aplicó la estrategia Git Flow y se habilitó el primer pipeline básico de CI.
5. El encargado de QA/documentación redactó las primeras historias de usuario en Markdown y configuró el tablero Kanban en Jira.

### Kanban 2
![Kanban 2](./img/Kanban2F2.png)

Actividades:
1. El backend implementó los endpoints para registrar usuarios y empresas, con encriptación de contraseñas y validación de datos.
2. Se habilitó la autenticación basada en JWT y roles para distinguir acceso entre usuario, empresa y administrador.
3. El frontend desarrolló los formularios de registro/login e integró el consumo de las APIs usando `fetch`.
4. Se creó el token de verificación de correo para usuarios y empresas (simulado en desarrollo).
5. QA documentó los flujos de registro y login, y preparó las pruebas unitarias para endpoints en Postman.

### Kanban 3
![Kanban 3](./img/Kanban3F2.png)

Actividades:
1. El backend completó la lógica para aprobar empresas, cargar CV en PDF, y cambiar estados de postulaciones.
2. Se agregó la lógica para reportes de empresas y calificaciones por parte de los usuarios.
3. El frontend desarrolló la página principal con el listado de ofertas activas y la vista detallada de una oferta.
4. Se implementó el formulario para aplicar a empleos, incluyendo la carga de archivos y feedback visual.
5. QA realizó pruebas de flujo completo con datos reales, validó respuestas del backend y documentó errores corregidos.