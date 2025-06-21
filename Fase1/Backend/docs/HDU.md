# Historias de usuario.

## Registro y autenticación

### 1. Registro de usuario

**Como** nuevo usuario,
**Quiero** registrarme en la plataforma,
**Para** poder buscar oportunidades laborales.

**Criterios de aceptación:**

- El usuario debe de proporcionar toda la información solicitada en la plataforma.
- El correo electrónico debe ser único para cada usuario.
- La contraseña debe de contar con mínimo 8 caracteres, se debe de incluir una letra minúscula, una mayúscula y un número como mínimo, con el fin de hacer más segura su contraseña.

---

### 2. Registro de empresa

**Como** empresa
**Quiero** registrame en la plataforma
**Para** poder gestionar procesos de reclutamiento.

**Criterios de aceptación:**

- La empresa debe registrar su correo corporativo y establecer una contraseña.
- La empresa debe de establacer su giro de negocio.
- El NIT de la empresa debe ser único.

---

### 3. Login de usuario

**Como** usuario
**Quiero** iniciar sesión
**Para** navegar entre distintos tipos de empleos.

**Criterios de aceptación:**

- El usuario ingresará su correo y contraseña para acceder.
- El usuario puede cerrar sesión en cualquier momento.
- Agregar un enlace para que el usuario pueda registrarse si aún no tiene cuenta.

---

### 4. Login de empresa

**Como** empresa
**Quiero** iniciar sesión
**Para** acceder a mi panel y gestionar mis procesos de reclutamiento.

**Criterios de aceptación:**

- La empresa deberá ingresar su correo y contraseña para acceder.
- La empresa puede cerrar sesión en cualquier momento.

---

### 5. Autenticación empresa

**Como** administrador
**Quiero** autenticar una empresa
**Para** que tenga acceso y pueda hacer uso de la plataforma 

**Criterios de aceptación:**

-  Que la empresa haya proporcionado sus datos de forma correcta.
- La empresa debe ser legítima.

---

### 6. Autenticación adminstrador

**Como** administrador
**Quiero** iniciar sesión
**Para** poder gestionar usuarios, permisos y generar reportes.

**Criterios de aceptación:**

- Acceder con un usuario y contraseñas predeterminados.
- Realizar una segunda autenticación con una contraseña distinta encriptada en un archivo "auth.ayd1".

---

## Funcionalidades del administrador

### 1. Aceptar empresa

**Como** administrador
**Quiero** aceptar una empresa
**Para que** puedan utilizar la plataforma. 

**Criterios de aceptación:**

- Se mosterará el listado de todas las empresas que esperan a ser aprobadas.
- Botón para aceptar o rechazar la solicitud.

---

### 2. Ver empresas

**Como** administrador
**Quiero** ver un listado de las empresas aceptadas
**Para** llevar un control, gestionarlas y dar de baja si es necesario.

**Criterios de aceptación:**

- Listado de empresas que ya fueron aceptadas anteriormente 
- Dar de baja a una empresa por algún motivo que se considere válido.

---

### 3. Ver usuarios

**Como** administrador
**Quiero** gestionar los usuarios
**Para** llevar un control de los usuarios de la plataforma

**Criterios de aceptación:**

- Listado con todos los usuarios registrados.
- Dar de baja a los usuarios que hagan un mal uso de la plataforma.

---

### 4. Generar reportes

**Como** administrador
**Quiero** ver las métricas de la plataforma
**Para** generar reportes y llevar un control de las estadísticas de la plataforma.

**Criterios de aceptación:**

- Generar un reporte sobre las empresas con más solicitudes de empleo publicadas.
- Categoría de empleo más buscada por los usuarios.
- Total de usuarios registrados
- Total de empresas registradas.
- Cualquier otra que sea conveniente para visualizar las métricas.

---

## Funcionalidades de usuario

### 1. Página principal

**Como** usuario
**Quiero** ver la página principal 
**Para** ver las ofertas de trabajo disponibles.

**Criterios de aceptación:**

- Listado de todas las ofertas de trabajo activas.
- En las ofertas de trabajo se deben de visualizar el nombre del puesto, empresa que lo ofrece, ubicación y el sueldo ofrecido.

---

### 2. Buscar empleo por área

**Como** usuario
**Quiero** buscar empleo por área
**Para** encontrar un empleo que esté acorde a mis intereses.

**Criterios de aceptación:**

- Buscar según las plazas de interés.
- Escribir en un campo de texto y pulsar un botón para que actue como filtro de búsqueda.
- La información se debe mostrar igual que la página principal.
- Es posible hacer uso de Combobox para filtrar las áreas, según las que estén ya registradas por las empresas.

---

### 3. Aplicar a empleo

**Como** usuario
**Quiero** aplicar a un empleo
**Para** que la empresa pueda revisar mi currículum y contratarme

**Criterios de aceptación:**

- Al aplciar aparecerá un modal para cargar el CV del usuario en formato pdf.
- El CV será enviado a la empresa para que sea revisado.
- Se deben de mostrar más detalles de la oferta.

---

### 4. Listado de aplicaciones

**Como** usuario
**Quiero** ver todas las aplicaciones de trabajo que he realizado
**Para** obtener información del proceso y estado de mi postulación.

**Criterios de aceptación:**

- Mostrar información sobre su proceso actual y el estado del mismo.
- Mostrar el nombre del puesto, la empresa que lo ofrece, lugar de trabajo y fecha que aplicó.

---

### 5. Eliminar postulación

**Como** usuario
**Quiero** eliminar la postulación
**Para** cancelar la postulación a ese empleo

**Criterios de aceptación:**

- Eliminar la postulación desde la vista del listado de aplicación.
- Aparecer un mensaje para confirmar que el usuario desea eliminar su candidatura.
- Borrar la candidatura del listado de aplicaciones.

---

## Funcionalidades de empresas

### 1. Gestión de aplicaciones

**Como** empresa
**Quiero** visualizar todas las aplicaciones a un empleo
**Para** seleccionar al mejor candidato para el empleo.

**Criterios de aceptación:**

- Visualizar todas las aplicaciones para los puestos que se han publlicado.
- Ordenar por la fecha más reciente.
- Datos mínimos a mostrar: fecha y puesto que aplicó, nombre del aplicante.

---

### 2. Atender aplicación

**Como** empresa
**Quiero** responder a los aplicantes
**Para** estudiar las aplicaciones de las personas.

**Criterios de aceptación:**

- Visualizar el pdf con el CV del aplicante.
- Actualizar el estado a "CV visto".
- Poder poner el estado de "finalista".
- Poder poner el estado como "proceso finalizado".

---

### 3. Publicar puesto de trabajo

**Como** empresa
**Quiero** publicar un puesto de trabajo
**Para** tener al mejor candidato para ese puesto

**Criterios de aceptación:**

- Llenar un formulario con toda la información del puesto.

---

### 4. Envío de correo a aplicante

**Como** empresa
**Quiero** enviar un correo electrónico al aplicante
**Para** tener un contacto directo con los finalistas.

**Criterios de aceptación:**

- Enviar un correo electrónico cuando un usuario sea finalista.
- En el correo se detallará cómo seguir con el proceso.

---

### 5. Historial de puestos de trabajo

**Como** empresa
**Quiero** ver los puestos publicados
**Para** tener un historial de los empleos publicados en la plataforma.

**Criterios de aceptación:**

- Visualizar todos los puestos de trabajo publicados.
- Incluir procesos ya finalizados, en proceso y cancelados