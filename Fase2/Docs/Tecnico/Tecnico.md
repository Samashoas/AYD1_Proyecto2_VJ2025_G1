## Arquitectura del proyecto
![Arquitectura del Proyecto](.//img/[AYD1]Despliegue.png)
## Base de datos
Se hará uso de docker para poder levantar el host que nos servirá para levantar nuestro servidor, para esto necesitaremos lo siguiente:

* Instalar docker, el cual se puede obtener buscando docker en el navegador, de igual forma aquí hay un video para realizar todo el proceso de instalación:

   [Instalacion de docker](https://www.youtube.com/watch?v=ZyBBv1JmnWQ)

* Buscar la imagen oficial de oracle en docker hub

```bash
$ docker search oracle/database
```

* Descargar la iamgen de Oracle

```bash
$ docker pull mysql
```

* Crear y ejecutar el contenedor

```bash
$ docker run --name some-mysql -e MYSQL_ROOT_PASSWORD=my-secret-pw -d mysql:tag
```
## Backend
### Autenticación y perfil.

1. Registro del usuario:
    - **Ruta:** /api/register
    - **Método:** POST
    - **Parámetros**
    ```json
    {  
    "nombre_completo": "string (requerido) - Nombre y apellidos completos",
    "nombre_usuario": "string (requerido) - Username único",
    "correo": "string (requerido) - Email único",
    "password": "string (requerido) - Contraseña",
    "id_pais": "integer (requerido) - ID del país",
    "numero": "string (requerido) - Número de teléfono",
    "id_extension": "integer (requerido) - ID de la extensión telefónica"
    }
    ```

2. Inicio de sesión:
    - **Ruta:** /api/login
    - **Método:** POST
    - **Parámetros**
    ```json
    {
    "correo": "string (requerido) - Email del usuario",
    "password": "string (requerido) - Contraseña del usuario"
    }
    ```

3. Obtener perfil de usuario:
    - **Ruta:** /api/user/profile
    - **Método:** GET
    - **Headers:** "Authorization" : `"Bearer <token>"`

4. Actualizar perfil de usuario:
    - **Ruta:** /api/user/profile
    - **Método:** PUT
    - **Headers:** "Authorization" : `"Bearer <token>"`
    - **Parámetros**
    ```json
    {
        "nombre": "string (requerido) - Nombre del usuario",
        "apellido": "string (requerido) - Apellido del usuario",
        "correo": "string (requerido) - Email",
        "nombre_usuario": "string (requerido) - Username",
        "id_pais": "integer (requerido) - ID del país",
        "numero": "string (requerido) - Número de teléfono",
        "id_extension": "integer (requerido) - ID de extensión",
        "password": "string (opcional) - Nueva contraseña",
        "verificado": "integer (opcional) - Estado de verificación"
    }    
    ```

5. Verificar email de usuario:
    - **Ruta:** /api/user/verify-email
    - **Método:** POST
    - **Headers:** "Authorization" : `"Bearer <token>"`

## Frontend
### Documentación del Componente `AdminDashboard`

Este documento detalla las partes más importantes del componente `AdminDashboard`, un panel de administración desarrollado en React con Bootstrap Icons y Recharts para visualización de datos. A continuación, se describen los elementos clave del código, su estructura y funcionalidades principales.

#### 1. **Estructura General**

El componente `AdminDashboard` es un panel de administración que permite gestionar empresas (pendientes y aprobadas), usuarios y reportes. Utiliza React Hooks (`useState`, `useNavigate`) para manejar el estado y la navegación, y organiza la interfaz en pestañas navegables.

### Dependencias Principales

- **React**: Framework para construir la interfaz.
- **React Router**: Para la navegación (`useNavigate`).
- **React Bootstrap Icons**: Iconos para mejorar la UI (`PeopleFill`, `Building`, etc.).
- **Recharts**: Para gráficos de barras en la sección de reportes (`BarChart`, `ResponsiveContainer`, etc.).

#### 2. **Datos de Ejemplo (**`mockData`**)**

Los datos de prueba (`mockData`) simulan la información que se mostraría en el panel:

- `empresasPendientes`: Lista de empresas pendientes de aprobación, con propiedades como `id`, `nombre`, `nit`, `direccion`, `telefono`, `giro`, `email`.
- `empresasAprobadas`: Lista de empresas aprobadas, incluye `fechaAprobacion`.
- `usuarios`: Lista de usuarios registrados con `id`, `nombre`, `email`, `fechaRegistro`, `estado`.
- `reportes`: Datos para gráficos:
  - `empresasTop`: Empresas con más vacantes publicadas.
  - `categoriasTop`: Categorías más buscadas.

```javascript
const mockData = {
  empresasPendientes: [{ id, nombre, nit, direccion, telefono, giro, email }, ...],
  empresasAprobadas: [{ id, nombre, nit, email, fechaAprobacion }, ...],
  usuarios: [{ id, nombre, email, fechaRegistro, estado }, ...],
  reportes: {
    empresasTop: [{ nombre, vacantes }, ...],
    categoriasTop: [{ nombre, busquedas }, ...]
  }
};
```

#### 3. **Componentes Reutilizables**

### `StatusBadge`

Muestra el estado de un usuario o empresa en forma de badge con colores según el estado:

- `pendiente`: Amarillo (`bg-warning`).
- `activo`: Verde (`bg-success`).
- `inactivo`: Gris (`bg-secondary`).
- `rechazado`: Rojo (`bg-danger`).

```javascript
const StatusBadge = ({ status }) => {
  const statusClasses = { /* clases de estilo según estado */ };
  return <span className={`badge ${statusClasses[status]}`}>{status.toUpperCase()}</span>;
};
```

### `ActionButton`

Botón reutilizable con un ícono y texto, usado para acciones como aprobar, rechazar o dar de baja.

```javascript
const ActionButton = ({ icon: Icon, label, variant = 'primary', onClick }) => (
  <button className={`btn btn-${variant} btn-sm d-flex align-items-center me-2`} onClick={onClick}>
    <Icon className="me-1" /> {label}
  </button>
);
```

#### 4. **Vistas Principales**

El componente organiza la interfaz en cuatro pestañas, cada una con una vista específica:

### `EmpresasPendientesView`

Muestra una tabla con empresas pendientes de aprobación. Incluye:

- Columnas: `Nombre`, `NIT`, `Dirección`, `Teléfono`, `Giro`, `Email`, `Acciones`.
- Acciones: Botones para **Aprobar** (`CheckCircle`) y **Rechazar** (`XCircle`).

```javascript
const EmpresasPendientesView = ({ empresas, onAprobar, onRechazar }) => (
  <div className="card mb-4">
    <table className="table table-hover mb-0">{/* ... */}</table>
  </div>
);
```

### `EmpresasAprobadasView`

Muestra empresas aprobadas con columnas: `Nombre`, `NIT`, `Email`, `Fecha Aprobación`, `Acciones`.

- Acción: **Dar de baja** (`PersonX`).

### `UsuariosView`

Muestra usuarios registrados con columnas: `Nombre`, `Email`, `Fecha Registro`, `Estado`, `Acciones`.

- Acción: **Dar de baja** (`PersonX`), cambia el estado a `inactivo`.

### `ReportesView`

Muestra dos gráficos de barras usando **Recharts**:

- **Empresas con más vacantes publicadas**: Gráfico de barras con datos de `reportes.empresasTop`.
- **Categorías más buscadas**: Gráfico de barras con datos de `reportes.categoriasTop`.
- Incluye un botón para exportar reportes.

```javascript
const ReportesView = ({ reportes }) => (
  <div className="card mb-4">
    <div className="row">
      <div className="col-md-6 mb-4">
        <h4>Empresas con más vacantes publicadas</h4>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={reportes.empresasTop}>{/* ... */}</BarChart>
        </ResponsiveContainer>
      </div>
      {/* Similar para categorías más buscadas */}
    </div>
  </div>
);
```

#### 5. **Componente Principal (**`AdminDashboard`**)**

### Estado y Navegación

- `useState`: Maneja:
  - `activeTab`: Controla la pestaña activa (`empresasPendientes`, `empresasAprobadas`, `usuarios`, `reportes`).
  - `empresasPendientes`, `empresasAprobadas`, `usuarios`: Listas de datos actualizables.
- `useNavigate`: Para redirigir al cerrar sesión (`/loginad`).

### Funcionalidades Principales

- **Navegación entre pestañas**: Botones en la barra de navegación para cambiar entre vistas.
- **Gestión de empresas**:
  - `aprobarEmpresa(id)`: Mueve una empresa de `empresasPendientes` a `empresasAprobadas` y agrega `fechaAprobacion`.
  - `rechazarEmpresa(id)`: Elimina una empresa de `empresasPendientes`.
  - `darDeBajaEmpresa(id)`: Elimina una empresa de `empresasAprobadas`.
- **Gestión de usuarios**:
  - `darDeBajaUsuario(id)`: Cambia el estado de un usuario a `inactivo`.
- **Cerrar sesión**: Redirige a `/loginad` con el botón de cerrar sesión (`BoxArrowRight`).

```javascript
const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('empresasPendientes');
  const [empresasPendientes, setEmpresasPendientes] = useState(mockData.empresasPendientes);
  const [empresasAprobadas, setEmpresasAprobadas] = useState(mockData.empresasAprobadas);
  const [usuarios, setUsuarios] = useState(mockData.usuarios);
  const navigate = useNavigate();

  // Funciones para gestionar empresas y usuarios
  const aprobarEmpresa = (id) => { /* ... */ };
  const rechazarEmpresa = (id) => { /* ... */ };
  const darDeBajaEmpresa = (id) => { /* ... */ };
  const darDeBajaUsuario = (id) => { /* ... */ };
  const handleLogout = () => navigate('/loginad');

  return (
    <div className="min-vh-100 bg-light">
      <nav className="navbar">{/* Barra de navegación con pestañas */}</nav>
      <main className="container py-4">
        {activeTab === 'empresasPendientes' && <EmpresasPendientesView /* ... */ />}
        {activeTab === 'empresasAprobadas' && <EmpresasAprobadasView /* ... */ />}
        {activeTab === 'usuarios' && <UsuariosView /* ... */ />}
        {activeTab === 'reportes' && <ReportesView /* ... */ />}
      </main>
    </div>
  );
};
```

#### 6. **Estilo y Diseño**

- **Bootstrap**: Utiliza clases de Bootstrap para la estructura (`card`, `table`, `btn`, etc.) y diseño responsivo (`table-responsive`, `col-md-6`).
- **Tailwind CSS**: No se usa explícitamente, pero las clases como `d-flex`, `align-items-center` y `me-2` son compatibles con estilos similares.
- **ResponsiveContainer**: Asegura que los gráficos de Recharts se adapten al tamaño de la pantalla.

## 7. **Notas Adicionales**

- **Interactividad**: Las acciones (aprobar, rechazar, dar de baja) actualizan el estado local y muestran alertas para retroalimentación.
- **Formato de Fechas**: Las fechas se muestran en formato local (`es-GT`) usando `toLocaleDateString`.
- **Exportación de Reportes**: El botón de exportación en `ReportesView` está implementado, pero su funcionalidad no está definida en el código actual.
- **Limitaciones**: Los datos son simulados (`mockData`). En un entorno real, se conectarían a una API.

Este componente es modular, reutilizable y diseñado para ser intuitivo, con una interfaz clara para administradores.
### Documentación del Componente `EmpresaDashboard`

Este documento detalla las partes más importantes del componente `EmpresaDashboard`, un panel de empresa desarrollado en React con Bootstrap Icons para gestionar aplicaciones de empleo y publicaciones de puestos de trabajo. A continuación, se describen los elementos clave del código, su estructura y funcionalidades principales.

## 1. **Estructura General**
El componente `EmpresaDashboard` es un panel para empresas que permite gestionar aplicaciones recibidas, visualizar y crear nuevos puestos de trabajo. Utiliza React Hooks (`useState`, `useNavigate`, `useLocation`) para manejar el estado, la navegación y los datos de la empresa, organizando la interfaz en pestañas navegables.

### Dependencias Principales
- **React**: Framework para construir la interfaz.
- **React Router**: Para navegación (`useNavigate`, `useLocation`).
- **React Bootstrap Icons**: Iconos para mejorar la UI (`PeopleFill`, `FileEarmarkText`, etc.).

## 2. **Datos de Ejemplo (`mockData`)**
Los datos de prueba (`mockData`) simulan la información mostrada en el panel:

- **`applications`**: Lista de aplicaciones de empleo con propiedades como `id`, `fecha`, `nombreCompleto`, `puesto`, `estado`, `cvUrl`, `email`.
- **`jobs`**: Lista de puestos de trabajo publicados con propiedades como `id`, `nombre`, `ubicacion`, `empresa`, `sueldo`, `tipoContrato`, `jornada`, `modalidad`, `fechaPublicacion`, `estado`, `aplicaciones`, `areaTrabajoId`.

```javascript
const mockData = {
  applications: [{ id, fecha, nombreCompleto, puesto, estado, cvUrl, email }, ...],
  jobs: [{ id, nombre, ubicacion, empresa, sueldo, tipoContrato, jornada, modalidad, fechaPublicacion, estado, aplicaciones, areaTrabajoId }, ...]
};
```

### Mapeos Adicionales
- **`AREAS_TRABAJO`**: Lista de áreas de trabajo con `id` y `nombre` (e.g., IT, Finanzas).
- **`REQUERIMIENTOS`**: Categorías para requisitos de puestos:
  - `educacion`: Niveles educativos (e.g., Primaria, Universitario).
  - `experiencia`: Años de experiencia (e.g., 0 años, 2 años).
  - `idiomas`: Idiomas requeridos (e.g., Español, Inglés).
  - `edad`: Rangos de edad (e.g., 18-20, 21-30).

## 3. **Componentes Reutilizables**
### `ApplicationStatusBadge`
Muestra el estado de una aplicación en forma de badge con colores según el estado:
- `Pendiente`: Amarillo (`bg-warning`).
- `CV visto`: Azul (`bg-info`).
- `Finalista`: Verde (`bg-success`).
- `Proceso Finalizado`: Rojo (`bg-danger`).

```javascript
const ApplicationStatusBadge = ({ status }) => {
  const statusClasses = { /* clases de estilo según estado */ };
  return <span className={`badge ${statusClasses[status]}`}>{status}</span>;
};
```

### `JobStatusBadge`
Muestra el estado de un puesto de trabajo:
- `Activo`: Verde (`bg-success`).
- `Finalizado`: Gris (`bg-secondary`).
- `Inactivo`: Rojo (`bg-danger`).

```javascript
const JobStatusBadge = ({ status }) => {
  const statusClasses = { /* clases de estilo según estado */ };
  return <span className={`badge ${statusClasses[status]}`}>{status}</span>;
};
```

## 4. **Vistas Principales**
El componente organiza la interfaz en dos pestañas principales y vistas adicionales para detalles y formularios:

### `ApplicationsView`
Muestra una tabla con aplicaciones de empleo, con filtros y búsqueda:
- **Columnas**: `Fecha`, `Nombre`, `Puesto`, `Estado`, `Acciones`.
- **Filtros**:
  - Búsqueda por nombre o puesto (`searchTerm`).
  - Filtro por estado (`filterStatus`: todos, Pendiente, CV visto, Finalista, Proceso Finalizado).
- **Acciones**: Botón para ver detalles (`Eye`).

```javascript
const ApplicationsView = ({ applications, searchTerm, filterStatus, onSearchChange, onFilterChange, onSelectApplication }) => (
  <div className="mb-4">
    <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4">
      {/* Búsqueda y filtro */}
    </div>
    <div className="card">
      <table className="table table-hover mb-0">{/* ... */}</table>
    </div>
  </div>
);
```

### `ApplicationDetail`
Muestra detalles de una aplicación seleccionada:
- **Información**: Nombre, puesto, fecha, email, estado.
- **Acciones**:
  - Descargar CV (cambia estado a `CV visto` si está en `Pendiente`).
  - Marcar como `CV visto`, `Finalista` o `Proceso Finalizado`.
- **Botón de volver**: Regresa a la lista de aplicaciones.

```javascript
const ApplicationDetail = ({ application, onBack, onUpdateStatus }) => (
  <div>
    <button className="btn btn-outline-secondary mb-4 d-flex align-items-center" onClick={onBack}>
      <ArrowLeft className="me-2" /> Volver
    </button>
    <div className="card mb-4">{/* Detalles y acciones */}</div>
  </div>
);
```

### `JobHistoryView`
Muestra una lista de puestos de trabajo publicados en tarjetas:
- **Información por puesto**: Nombre, empresa, estado, ubicación, sueldo, área, jornada, modalidad, aplicaciones, fecha de publicación.
- **Acción**: Botón para crear un nuevo puesto (`Plus`).

```javascript
const JobHistoryView = ({ jobs, onCreateJob }) => (
  <div>
    <div className="d-flex justify-content-between align-items-center mb-4">
      <h2>Historial de Puestos</h2>
      <button className="btn btn-primary d-flex align-items-center" onClick={onCreateJob}>
        <Plus className="me-2" /> Nuevo Puesto
      </button>
    </div>
    <div className="row g-4">{/* Tarjetas de puestos */}</div>
  </div>
);
```

### `JobForm`
Formulario para crear un nuevo puesto de trabajo:
- **Campos**:
  - Obligatorios: Nombre, área de trabajo, ubicación, empresa (solo lectura), sueldo, tipo de contrato, jornada, modalidad, descripción.
  - Opcionales: Educación mínima, experiencia, idiomas, rango de edad.
- **Acciones**: Publicar puesto o cancelar.

```javascript
const JobForm = ({ jobForm, onJobFormChange, onSubmit, onCancel, empresaNombre }) => (
  <div>
    <button className="btn btn-outline-secondary mb-4 d-flex align-items-center" onClick={onCancel}>
      <ArrowLeft className="me-2" /> Volver
    </button>
    <div className="card">
      <form onSubmit={e => { e.preventDefault(); onSubmit(); }}>{/* Campos del formulario */}</form>
    </div>
  </div>
);
```

## 5. **Componente Principal (`EmpresaDashboard`)**
### Estado y Navegación
- **`useState`**: Maneja:
  - `activeTab`: Controla la pestaña activa (`aplicaciones`, `puestos`).
  - `applications`, `jobs`: Listas de aplicaciones y puestos.
  - `selectedApplication`: Aplicación seleccionada para ver detalles.
  - `showJobForm`: Muestra u oculta el formulario de nuevo puesto.
  - `searchTerm`, `filterStatus`: Para búsqueda y filtrado de aplicaciones.
  - `jobForm`: Estado del formulario de nuevo puesto.
- **`useNavigate`, `useLocation`**: Para navegación y obtener datos de la empresa desde `location.state` o `localStorage`.

### Funcionalidades Principales
- **Gestión de aplicaciones**:
  - `updateApplicationStatus(id, newStatus)`: Actualiza el estado de una aplicación y muestra alertas para `Finalista` o `Proceso Finalizado`.
- **Gestión de puestos**:
  - `handleJobFormChange(e)`: Actualiza el formulario de nuevo puesto.
  - `handleCreateJob()`: Crea un nuevo puesto y lo agrega a la lista de `jobs`.
- **Cerrar sesión**: Elimina `empresaData` de `localStorage` y redirige a `/logineps`.

```javascript
const EmpresaDashboard = () => {
  const [activeTab, setActiveTab] = useState('aplicaciones');
  const [applications, setApplications] = useState(mockData.applications);
  const [jobs, setJobs] = useState(mockData.jobs);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [showJobForm, setShowJobForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('todos');
  const navigate = useNavigate();
  const location = useLocation();

  const empresaData = (location.state && location.state.empresaData) || 
                     JSON.parse(localStorage.getItem('empresaData')) || 
                     { nombre: "TechCorp Guatemala????" };

  const handleLogout = () => {
    localStorage.removeItem('empresaData');
    navigate('/logineps');
  };

  return (
    <div className="min-vh-100 bg-light">
      <nav className="navbar">{/* Barra de navegación con pestañas */}</nav>
      <main className="container py-4">
        {selectedApplication ? (
          <ApplicationDetail /* ... */ />
        ) : showJobForm ? (
          <JobForm /* ... */ />
        ) : activeTab === 'aplicaciones' ? (
          <ApplicationsView /* ... */ />
        ) : (
          <JobHistoryView /* ... */ />
        )}
      </main>
    </div>
  );
};
```

## 6. **Estilo y Diseño**
- **Bootstrap**: Utiliza clases de Bootstrap para la estructura (`card`, `table`, `btn`, `form-control`, etc.) y diseño responsivo (`col-md-6`, `table-responsive`).
- **Iconos**: Los iconos de Bootstrap (`PeopleFill`, `FileEarmarkText`, etc.) mejoran la usabilidad visual.
- **Formato de Fechas**: Las fechas se muestran en formato local (`es-GT`) usando `toLocaleDateString`.
- **Diseño Responsivo**: Uso de `row`, `col-md-*`, y `d-flex` para adaptarse a diferentes tamaños de pantalla.

## 7. **Notas Adicionales**
- **Interactividad**: Las acciones (ver CV, cambiar estado, crear puesto) actualizan el estado local y muestran alertas para retroalimentación.
- **Datos de Empresa**: Se obtienen de `location.state` o `localStorage`, con un valor por defecto si no están disponibles.
- **Limitaciones**: Los datos son simulados (`mockData`). En un entorno real, se conectarían a una API. La funcionalidad de descargar CV no está implementada.
- **Validación**: El formulario de nuevo puesto incluye campos obligatorios, pero no hay validación adicional en el frontend.

Este componente es modular, intuitivo y diseñado para facilitar la gestión de aplicaciones y puestos de trabajo por parte de una empresa.
### Documentación del Componente `Usr`

Este documento detalla las partes más importantes del componente `Usr`, un panel de usuario desarrollado en React con React Bootstrap y React Icons para buscar empleos y gestionar aplicaciones. A continuación, se describen los elementos clave del código, su estructura y funcionalidades principales.

## 1. **Estructura General**
El componente `Usr` es un panel de usuario que permite buscar ofertas de empleo, postularse a ellas y gestionar aplicaciones enviadas. Utiliza React Hooks (`useState`, `useEffect`, `useNavigate`) para manejar el estado, cargar datos y navegar, organizando la interfaz en dos pestañas: "Buscar Empleos" y "Mis Aplicaciones".

### Dependencias Principales
- **React**: Framework para construir la interfaz.
- **React Router**: Para navegación (`useNavigate`).
- **React Bootstrap**: Componentes de UI (`Container`, `Card`, `Tabs`, etc.).
- **React Icons**: Iconos para mejorar la UI (`FaSearch`, `FaMapMarkerAlt`, etc.).

## 2. **Datos de Ejemplo**
Los datos de empleo y aplicaciones son simulados y cargados mediante `useEffect`:

- **Trabajos**: Lista de ofertas laborales con propiedades como `id`, `puesto`, `empresa`, `ubicacion`, `ubicacionFisica`, `area`, `sueldo`, `tipoContrato`, `jornada`, `modalidad`, `fechaPublicacion`, `descripcionExtendida`, `educacionMinima`, `experiencia`, `idiomas`, `rangoEdad`, `habilidades`, `destacado`, `nuevo`.
- **Aplicaciones**: Lista de aplicaciones del usuario con `id`, `trabajoId`, `puesto`, `empresa`, `ubicacion`, `fechaAplicacion`, `estado`.

```javascript
const dataEjemplo = [
  {
    id: 1,
    puesto: "Desarrollador Frontend React",
    empresa: "Tech Solutions Inc.",
    ubicacion: "Remoto",
    area: "Tecnología e IT",
    sueldo: "Q10,000",
    // Otros campos...
  },
  // Más trabajos...
];
const aplicacionesEjemplo = [
  {
    id: 1,
    trabajoId: 1,
    puesto: "Desarrollador Frontend React",
    empresa: "Tech Solutions Inc.",
    ubicacion: "Remoto",
    fechaAplicacion: "2023-06-16",
    estado: "cv_visto"
  },
  // Más aplicaciones...
];
```

### Áreas Disponibles
Lista de áreas laborales para filtrar empleos (e.g., Tecnología e IT, Finanzas, Marketing).

```javascript
const areas = [
  'Todas las áreas',
  'Tecnología e IT',
  'Finanzas',
  'Recursos Humanos',
  // Más áreas...
];
```

### Estados de Aplicación
Mapeo de estados con texto y estilo de badge:
- `postulado`: Azul (`primary`).
- `cv_visto`: Azul claro (`info`).
- `finalista`: Amarillo (`warning`).
- `proceso_finalizado`: Verde (`success`).

```javascript
const estadosAplicacion = {
  'postulado': { text: 'Postulado', variant: 'primary' },
  'cv_visto': { text: 'CV Visto', variant: 'info' },
  'finalista': { text: 'Finalista', variant: 'warning' },
  'proceso_finalizado': { text: 'Proceso Finalizado', variant: 'success' }
};
```

## 3. **Componentes Principales**
### Pestaña "Buscar Empleos"
Muestra un buscador y una lista de empleos filtrados:
- **Buscador**: Filtra por puesto/empresa (`busqueda`), ubicación (`filtroUbicacion`) y área (`filtroArea`).
- **Filtros Rápidos**: Botón para limpiar filtros.
- **Resultados**: Tarjetas de empleos con detalles como puesto, empresa, ubicación, sueldo, habilidades, fecha de publicación, jornada y área.
- **Badges**: Indicadores de "Destacado" (`FaStar`) y "Nuevo" (`success`).

```javascript
const trabajosFiltrados = trabajos.filter(trabajo => {
  const coincideBusqueda = trabajo.puesto.toLowerCase().includes(busqueda.toLowerCase()) || 
                           trabajo.empresa.toLowerCase().includes(busqueda.toLowerCase());
  const coincideUbicacion = filtroUbicacion === '' || 
                            trabajo.ubicacion.toLowerCase().includes(filtroUbicacion.toLowerCase());
  const coincideArea = filtroArea === '' || filtroArea === 'Todas las áreas' ||
                        trabajo.area === filtroArea;
  return coincideBusqueda && coincideUbicacion && coincideArea;
});
```

### Pestaña "Mis Aplicaciones"
Muestra una tabla con las aplicaciones del usuario:
- **Columnas**: Puesto, empresa, ubicación, fecha de aplicación, estado, acciones.
- **Acciones**: Eliminar aplicación (`FaTrash`).
- **Mensaje Empty**: Si no hay aplicaciones, muestra un mensaje con un botón para buscar empleos.

```javascript
<Table hover>
  <tr>
    <th>Puesto</th><th>Empresa</th><th>Ubicación</th><th>Fecha Aplicación</th><th>Estado</th><th>Acciones</th>
  </tr>
  {/* Mapear aplicaciones */}
</Table>
```

### Modal de Detalles y Aplicación
Muestra detalles de un empleo y permite postularse:
- **Detalles**: Puesto, empresa, ubicación física, sueldo, tipo de contrato, jornada, modalidad, descripción, requerimientos (educación, experiencia, idiomas, edad), habilidades.
- **Formulario de Aplicación**: Subir CV en PDF (`handleArchivoChange` valida el formato).
- **Confirmación**: Alerta de éxito tras aplicar (`aplicacionExitosa`).

```javascript
<Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
  <Modal.Body>
    <Row>
      <Col md={8}>{/* Detalles del empleo */}</Col>
      <Col md={4}>
        <Card className="bg-light">
          <Form.Group>
            <Form.Label>Seleccionar CV (PDF)</Form.Label>
            <Form.Control type="file" accept=".pdf" onChange={handleArchivoChange} />
          </Form.Group>
          <Button onClick={handleAplicar}>Enviar Aplicación</Button>
        </Card>
      </Col>
    </Row>
  </Modal.Body>
</Modal>
```

### Modal de Confirmación de Eliminación
Confirma la eliminación de una aplicación con un mensaje y botones para cancelar o confirmar.

```javascript
<Modal show={showConfirmDelete} onHide={() => setShowConfirmDelete(false)}>
  <Modal.Body>
    <p>¿Estás seguro de que deseas eliminar tu candidatura para el puesto de:</p>
    <p><strong>{aplicacionAEliminar.puesto}</strong> en <strong>{aplicacionAEliminar.empresa}</strong>?</p>
  </Modal.Body>
  <Modal.Footer>
    <Button variant="secondary" onClick={() => setShowConfirmDelete(false)}>Cancelar</Button>
    <Button variant="danger" onClick={confirmarEliminacion}>Sí, eliminar</Button>
  </Modal.Footer>
</Modal>
```

## 4. **Componente Principal (`Usr`)**
### Estado y Navegación
- **`useState`**:
  - `trabajos`, `misAplicaciones`: Listas de empleos y aplicaciones.
  - `cargando`, `error`: Estado de carga y errores.
  - `busqueda`, `filtroUbicacion`, `filtroArea`: Filtros de búsqueda.
  - `activeTab`: Pestaña activa (`buscar`, `aplicaciones`).
  - `showModal`, `trabajoSeleccionado`, `archivoCV`, `aplicacionExitosa`: Control del modal de aplicación.
  - `showConfirmDelete`, `aplicacionAEliminar`: Confirmación de eliminación.
- **`useEffect`**: Carga datos de ejemplo al montar el componente.
- **`useNavigate`**: Para redirigir al cerrar sesión (`/loginusr`).

### Funcionalidades Principales
- **Búsqueda y Filtros**: Filtra empleos dinámicamente por texto, ubicación y área.
- **Postulación**:
  - `handleVerDetalles(trabajo)`: Abre el modal con detalles.
  - `handleAplicar()`: Valida el CV (PDF) y agrega una nueva aplicación.
- **Gestión de Aplicaciones**:
  - `handleEliminarAplicacion(aplicacion)`: Inicia el proceso de eliminación.
  - `confirmarEliminacion()`: Elimina la aplicación seleccionada.
- **Formato de Fechas**: `formatFecha(fecha)` muestra fechas relativas (e.g., "Hoy", "Hace 3 días").
- **Cerrar Sesión**: Redirige a `/loginusr`.

```javascript
const Usr = () => {
  const navigate = useNavigate();
  const [trabajos, setTrabajos] = useState([]);
  const [misAplicaciones, setMisAplicaciones] = useState([]);
  const [activeTab, setActiveTab] = useState('buscar');
  // Otros estados...

  useEffect(() => {
    const fetchTrabajos = async () => {
      try {
        setCargando(true);
        // Cargar datos de ejemplo
        setTrabajos(dataEjemplo);
        setCargando(false);
      } catch (err) {
        setError(err.message);
        setCargando(false);
      }
    };
    const cargarAplicaciones = () => {
      setMisAplicaciones(aplicacionesEjemplo);
    };
    fetchTrabajos();
    cargarAplicaciones();
  }, []);

  return (
    <Container className="my-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Panel de Usuario</h1>
        <Button variant="outline-danger" onClick={handleLogout}>
          <FaSignOutAlt /> Cerrar Sesión
        </Button>
      </div>
      <Tabs activeKey={activeTab} onSelect={(k) => setActiveTab(k)}>
        <Tab eventKey="buscar" title="Buscar Empleos">{/* Contenido */}</Tab>
        <Tab eventKey="aplicaciones" title={`Mis Aplicaciones (${misAplicaciones.length})`}>{/* Contenido */}</Tab>
      </Tabs>
      {/* Modales */}
    </Container>
  );
};
```

## 5. **Estilo y Diseño**
- **React Bootstrap**: Componentes como `Card`, `Table`, `Modal`, `Badge` para una UI consistente.
- **React Icons**: Iconos (`FaSearch`, `FaMapMarkerAlt`, etc.) para mejorar la usabilidad visual.
- **CSS Personalizado**: Define transiciones (`hover-effect`), colores (`text-primary`, `btn-primary`) y estilos de pestañas activas.
- **Responsivo**: Uso de `Row`, `Col`, y clases como `md={6}` para adaptarse a diferentes pantallas.

```css
<style>
  .hover-effect {
    transition: transform 0.2s, box-shadow 0.2s;
    border-radius: 10px;
    overflow: hidden;
  }
  .hover-effect:hover {
    transform: translateY(-5px);
    box-shadow: 0 10px 20px rgba(0,0,0,0.1);
  }
  .text-primary {
    color: #2c3e50 !important;
  }
  .btn-primary {
    background-color: #3498db;
    border-color: #3498db;
  }
  .nav-tabs .nav-link.active {
    background-color: #3498db;
    border-color: #3498db;
    color: white;
  }
</style>
```

## 📘 Servicios AWS utilizados en el despliegue

### 🗄️ Amazon RDS (Relational Database Service)

Amazon RDS es un servicio de base de datos relacional administrado por AWS. Permite configurar, operar y escalar una base de datos en la nube con facilidad. En este proyecto se utilizó **MySQL** como motor de base de datos, alojado en una instancia de RDS, lo que proporciona alta disponibilidad, respaldo automático y seguridad gestionada.

#### Características relevantes:
- **Motor:** MySQL 8.0
- **Ventajas clave:**
  - Backups automáticos y snapshots manuales.
  - Alta disponibilidad y replicación en zonas múltiples (Multi-AZ).
  - Administración de escalabilidad de almacenamiento.
  - Acceso seguro mediante VPC y grupos de seguridad.

#### Uso en el proyecto:
- Almacenamiento de usuarios, empresas, ofertas laborales, postulaciones y autenticación.
- Conectado directamente desde la aplicación Flask desplegada en EC2 mediante credenciales seguras.
- Configuración de acceso restringido por IP o por grupo de seguridad.

---

### 💻 Amazon EC2 (Elastic Compute Cloud)

Amazon EC2 proporciona capacidad de cómputo escalable en la nube. Es el servicio en el que se desplegó el **backend desarrollado con Python y Flask**, permitiendo exponer una API RESTful a través de internet, en conjunto con la base de datos RDS y el frontend React.

#### Características relevantes:
- **Sistema operativo:** Ubuntu Server 22.04 LTS
- **Tipo de instancia recomendado:** t2.micro / t3.small (para pruebas y ambientes educativos)
- **Ventajas clave:**
  - Control total sobre el entorno del servidor.
  - Integración con otros servicios de AWS como RDS, S3 y CloudWatch.
  - Escalabilidad vertical y horizontal.
  - Acceso SSH seguro para administración remota.

### Uso en el proyecto:
- Despliegue del backend Flask con `gunicorn` o `uwsgi`.
- Servidor accesible a través de IP pública o DNS proporcionado por EC2.
- Configuración de `nginx` como proxy inverso (opcional).
- Integración con GitLab CI/CD para despliegue automatizado en push a rama `main`.

---

### 🔐 Seguridad y configuración

- **RDS:** Accesible solo desde la IP del servidor EC2 (controlado mediante grupo de seguridad).
- **EC2:** Puerto 22 abierto para SSH (limitado por IP), puerto 5000 o 80/443 para el backend y API.
- **Variables sensibles:** Almacenadas como variables de entorno en EC2 (`.env`) y no incluidas en el repositorio.

---

### 🛠️ Herramientas adicionales

- **GitLab CI/CD:** para automatizar despliegues del backend.
- **Docker (opcional):** para contenerizar el backend y facilitar la portabilidad.
- **Postman:** para pruebas de endpoints una vez desplegados.

### 6. **Notas Adicionales**
- **Interactividad**: Filtros dinámicos, modales para postulación y eliminación, alertas de éxito.
- **Validación**: Verifica que el CV sea PDF (`handleArchivoChange`) y requiere CV para postularse.
- **Limitaciones**: Datos simulados; en un entorno real, se conectarían a una API. La funcionalidad de subir CV no está implementada en el backend.
- **Accesibilidad**: Uso de `visually-hidden` para el spinner y atributos ARIA implícitos en React Bootstrap.
- **Formato de Fechas**: Fechas relativas para una mejor experiencia de usuario.

Este componente es intuitivo, modular y diseñado para facilitar la búsqueda y gestión de empleos por parte de los usuarios.
 
Agradecimientos especiales: [Agradecimientos](https://medium.com/@dabeenp22/aws-access-denied-by-ec2-instance-connect-fadf6db9b5ef)

v2.0.0