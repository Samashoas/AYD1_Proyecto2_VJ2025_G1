# Historias de usuario.

## Registro y autenticación

### 1. Registro de usuario

**Como** nuevo usuario  
**Quiero** registrarme en la plataforma  
**Para** poder buscar oportunidades laborales.

**Criterios de aceptación:**

- El usuario debe de proporcionar toda la información solicitada en la plataforma.
- El correo electrónico debe ser único para cada usuario.
- La contraseña debe de contar con mínimo 8 caracteres, incluir una letra minúscula, una mayúscula y un número como mínimo.

---

### 2. Registro de empresa

**Como** empresa  
**Quiero** registrarme en la plataforma  
**Para** poder gestionar procesos de reclutamiento.

**Criterios de aceptación:**

- La empresa debe registrar su correo corporativo y establecer una contraseña.
- La empresa debe establecer su giro de negocio.
- El NIT de la empresa debe ser único.

---

### 3. Login de usuario

**Como** usuario  
**Quiero** iniciar sesión  
**Para** navegar entre distintos tipos de empleos.

**Criterios de aceptación:**

- El usuario ingresará su correo y contraseña para acceder.
- El usuario puede cerrar sesión en cualquier momento.
- Agregar un enlace para registrarse si aún no tiene cuenta.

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
**Para** que tenga acceso y pueda hacer uso de la plataforma.

**Criterios de aceptación:**

- La empresa ha proporcionado sus datos correctamente.
- La empresa debe ser legítima.

---

### 6. Autenticación administrador

**Como** administrador  
**Quiero** iniciar sesión  
**Para** poder gestionar usuarios, permisos y generar reportes.

**Criterios de aceptación:**

- Acceder con usuario y contraseña predeterminados.
- Realizar una segunda autenticación con un archivo "auth.ayd1" con contraseña encriptada.

---

## Funcionalidades del administrador

### 1. Aceptar empresa

**Como** administrador  
**Quiero** aceptar una empresa  
**Para que** pueda utilizar la plataforma.

**Criterios de aceptación:**

- Listado de empresas pendientes de aprobación.
- Botón para aceptar o rechazar solicitudes.

---

### 2. Ver empresas

**Como** administrador  
**Quiero** ver un listado de empresas aceptadas  
**Para** gestionarlas y dar de baja si es necesario.

**Criterios de aceptación:**

- Ver empresas aceptadas.
- Posibilidad de dar de baja alguna por motivos válidos.

---

### 3. Ver usuarios

**Como** administrador  
**Quiero** gestionar los usuarios  
**Para** mantener el control de la plataforma.

**Criterios de aceptación:**

- Listado de usuarios registrados.
- Posibilidad de dar de baja por mal uso.

---

### 4. Generar reportes

**Como** administrador  
**Quiero** ver métricas de la plataforma  
**Para** generar reportes útiles para su análisis.

**Criterios de aceptación:**

- Reporte de empresas con más solicitudes.
- Categoría de empleo más buscada.
- Total de usuarios y empresas.
- Otros reportes útiles.

---

## Funcionalidades de usuario

### 1. Página principal

**Como** usuario  
**Quiero** ver la página principal  
**Para** ver ofertas de trabajo activas.

**Criterios de aceptación:**

- Ver listado de ofertas con: nombre del puesto, empresa, ubicación y sueldo.

---

### 2. Buscar empleo por área

**Como** usuario  
**Quiero** buscar empleo por área  
**Para** encontrar empleos acorde a mis intereses.

**Criterios de aceptación:**

- Buscar escribiendo el área de interés.
- Ver resultados con la misma estructura de la página principal.
- Uso opcional de ComboBox por área registrada.

---

### 3. Aplicar a empleo

**Como** usuario  
**Quiero** aplicar a un empleo  
**Para** que la empresa revise mi currículum.

**Criterios de aceptación:**

- Modal para cargar CV en PDF.
- Visualizar más detalles del empleo.

---

### 4. Listado de aplicaciones

**Como** usuario  
**Quiero** ver mis postulaciones  
**Para** seguir el estado de mis aplicaciones.

**Criterios de aceptación:**

- Ver nombre del puesto, empresa, lugar y fecha.
- Ver estado: postulado, CV visto, finalista, finalizado.

---

### 5. Eliminar postulación

**Como** usuario  
**Quiero** eliminar una postulación  
**Para** cancelar mi aplicación.

**Criterios de aceptación:**

- Eliminar desde listado.
- Confirmar la acción con mensaje.
- Remover del listado.

---

## Funcionalidades de empresas

### 1. Gestión de aplicaciones

**Como** empresa  
**Quiero** ver aplicaciones recibidas  
**Para** seleccionar a los candidatos más adecuados.

**Criterios de aceptación:**

- Ver todas las aplicaciones.
- Orden por fecha reciente.
- Mostrar: fecha, puesto, nombre del aplicante.

---

### 2. Atender aplicación

**Como** empresa  
**Quiero** gestionar las aplicaciones  
**Para** avanzar en el proceso de selección.

**Criterios de aceptación:**

- Ver CV en PDF.
- Cambiar estado a: CV visto, finalista, proceso finalizado.

---

### 3. Publicar puesto de trabajo

**Como** empresa  
**Quiero** publicar un puesto  
**Para** encontrar candidatos.

**Criterios de aceptación:**

- Formulario con todos los campos necesarios.

---

### 4. Envío de correo a aplicante

**Como** empresa  
**Quiero** contactar al aplicante  
**Para** coordinar los siguientes pasos del proceso.

**Criterios de aceptación:**

- Enviar correo automático a finalistas.
- Detallar instrucciones en el correo.

---

### 5. Historial de puestos de trabajo

**Como** empresa  
**Quiero** ver mi historial de publicaciones  
**Para** llevar control de procesos anteriores.

**Criterios de aceptación:**

- Ver todas las publicaciones: activas, finalizadas y canceladas.