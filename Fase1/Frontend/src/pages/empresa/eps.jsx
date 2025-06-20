import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  PeopleFill, FileEarmarkText, Plus, Eye, CheckCircle, XCircle, Calendar,
  GeoAlt, Building, Cash, Clock, Book, Globe, Person,
  Envelope, Download, ArrowLeft, Funnel, Search, BoxArrowRight
} from 'react-bootstrap-icons';

// Datos de ejemplo
const mockData = {
  applications: [
    {
      id: 1,
      fecha: '2025-06-17',
      nombreCompleto: 'María García López',
      puesto: 'Desarrollador Frontend',
      estado: 'Pendiente',
      cvUrl: '#',
      email: 'maria.garcia@email.com'
    },
    {
      id: 2,
      fecha: '2025-06-16',
      nombreCompleto: 'Carlos Rodríguez',
      puesto: 'Analista de Datos',
      estado: 'CV visto',
      cvUrl: '#',
      email: 'carlos.rodriguez@email.com'
    },
    {
      id: 3,
      fecha: '2025-06-15',
      nombreCompleto: 'Ana Martínez',
      puesto: 'Desarrollador Frontend',
      estado: 'Finalista',
      cvUrl: '#',
      email: 'ana.martinez@email.com'
    }
  ],
  jobs: [
    {
      id: 1,
      nombre: 'Desarrollador Frontend',
      ubicacion: 'Ciudad de Guatemala',
      empresa: 'TechCorp Guatemala',
      sueldo: 8000,
      tipoContrato: 'indefinido',
      jornada: 'tiempo completo',
      modalidad: 'híbrido',
      fechaPublicacion: '2025-06-10',
      estado: 'Activo',
      aplicaciones: 15,
      areaTrabajoId: 1
    },
    {
      id: 2,
      nombre: 'Analista de Datos',
      ubicacion: 'Antigua Guatemala',
      empresa: 'TechCorp Guatemala',
      sueldo: 7500,
      tipoContrato: 'temporal',
      jornada: 'tiempo completo',
      modalidad: 'remoto',
      fechaPublicacion: '2025-06-05',
      estado: 'Finalizado',
      aplicaciones: 8,
      areaTrabajoId: 1
    }
  ]
};

// Mapeo de áreas de trabajo con IDs
const AREAS_TRABAJO = [
  { id: 1, nombre: 'IT' },
  { id: 2, nombre: 'FINANZAS' },
  { id: 3, nombre: 'RECURSOS HUMANOS' },
  { id: 4, nombre: 'VENTAS' },
  { id: 5, nombre: 'MARKETING' },
  { id: 6, nombre: 'OPERACIONES' },
  { id: 7, nombre: 'LOGÍSTICA' },
  { id: 8, nombre: 'ATENCIÓN AL CLIENTE' },
  { id: 9, nombre: 'DESARROLLO DE SOFTWARE' },
  { id: 10, nombre: 'ADMINISTRACIÓN' },
  { id: 11, nombre: 'COMPRAS' },
  { id: 12, nombre: 'SISTEMAS' },
  { id: 13, nombre: 'LEGAL' }
];

// Mapeo de requerimientos
const REQUERIMIENTOS = {
  educacion: [
    { id: 1, nombre: 'Primaria' },
    { id: 2, nombre: 'Secundaria' },
    { id: 3, nombre: 'Bachillerato' },
    { id: 4, nombre: 'Universitario' }
  ],
  experiencia: [
    { id: 5, nombre: '0 años de experiencia' },
    { id: 6, nombre: '2 años de experiencia' },
    { id: 7, nombre: '5 años de experiencia' },
    { id: 8, nombre: '10 años de experiencia' }
  ],
  idiomas: [
    { id: 9, nombre: 'Español' },
    { id: 10, nombre: 'Inglés' },
    { id: 11, nombre: 'Español e Inglés' }
  ],
  edad: [
    { id: 12, nombre: '18-20' },
    { id: 13, nombre: '21-30' },
    { id: 14, nombre: '31-40' },
    { id: 15, nombre: '41-50' }
  ]
};

const ApplicationStatusBadge = ({ status }) => {
  const statusClasses = {
    'Pendiente': 'bg-warning text-dark',
    'CV visto': 'bg-info text-white',
    'Finalista': 'bg-success text-white',
    'Proceso Finalizado': 'bg-danger text-white'
  };

  return (
    <span className={`badge ${statusClasses[status] || 'bg-secondary'}`}>
      {status}
    </span>
  );
};

const JobStatusBadge = ({ status }) => {
  const statusClasses = {
    'Activo': 'bg-success text-white',
    'Finalizado': 'bg-secondary text-white',
    'Inactivo': 'bg-danger text-white'
  };

  return (
    <span className={`badge ${statusClasses[status] || 'bg-secondary'}`}>
      {status}
    </span>
  );
};

const ApplicationsView = ({ 
  applications, 
  searchTerm, 
  filterStatus, 
  onSearchChange, 
  onFilterChange, 
  onSelectApplication 
}) => {
  const filteredApplications = applications.filter(app => {
    const matchesSearch = app.nombreCompleto.toLowerCase().includes(searchTerm.toLowerCase()) ||
    app.puesto.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'todos' || app.estado === filterStatus;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="mb-4">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4">
        <h2 className="mb-3 mb-md-0">Gestión de Aplicaciones</h2>
        <div className="d-flex flex-column flex-md-row gap-3 w-100 w-md-auto">
          <div className="input-group" style={{ maxWidth: '300px' }}>
            <span className="input-group-text">
              <Search />
            </span>
            <input
              type="text"
              className="form-control"
              placeholder="Buscar aplicaciones..."
              value={searchTerm}
              onChange={onSearchChange}
            />
          </div>
          <select
            className="form-select"
            value={filterStatus}
            onChange={onFilterChange}
            style={{ maxWidth: '200px' }}
          >
            <option value="todos">Todos los estados</option>
            <option value="Pendiente">Pendiente</option>
            <option value="CV visto">CV visto</option>
            <option value="Finalista">Finalista</option>
            <option value="Proceso Finalizado">Proceso Finalizado</option>
          </select>
        </div>
      </div>

      <div className="card">
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead className="table-light">
              <tr>
                <th>
                  <div className="d-flex align-items-center gap-2">
                    <Calendar /> Fecha
                  </div>
                </th>
                <th>
                  <div className="d-flex align-items-center gap-2">
                    <Person /> Nombre
                  </div>
                </th>
                <th>
                  <div className="d-flex align-items-center gap-2">
                    <Building /> Puesto
                  </div>
                </th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredApplications.length > 0 ? (
                filteredApplications.map(app => (
                  <tr key={app.id}>
                    <td>{new Date(app.fecha).toLocaleDateString('es-GT')}</td>
                    <td className="fw-semibold">{app.nombreCompleto}</td>
                    <td>{app.puesto}</td>
                    <td>
                      <ApplicationStatusBadge status={app.estado} />
                    </td>
                    <td>
                      <button 
                        className="btn btn-link p-0 text-decoration-none"
                        onClick={() => onSelectApplication(app)}
                      >
                        <Eye className="me-1" /> Ver
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="text-center py-4 text-muted">
                    No se encontraron aplicaciones
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const ApplicationDetail = ({ application, onBack, onUpdateStatus }) => {
  const handleDownloadCV = () => {
    if (application.estado === 'Pendiente') {
      onUpdateStatus(application.id, 'CV visto');
    }
    // Lógica para descargar el CV
  };

  return (
    <div>
      <button 
        className="btn btn-outline-secondary mb-4 d-flex align-items-center"
        onClick={onBack}
      >
        <ArrowLeft className="me-2" /> Volver
      </button>

      <div className="card mb-4">
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-start mb-4">
            <div>
              <h2 className="mb-1">{application.nombreCompleto}</h2>
              <p className="text-muted mb-1">Aplicación para: {application.puesto}</p>
              <small className="text-muted">
                Fecha: {new Date(application.fecha).toLocaleDateString('es-GT')}
              </small>
            </div>
            <ApplicationStatusBadge status={application.estado} />
          </div>

          <div className="row">
            <div className="col-md-6">
              <div className="mb-4">
                <h5 className="mb-3">Información del Aplicante</h5>
                <div className="d-flex align-items-center mb-2">
                  <Envelope className="me-2 text-muted" />
                  <span>{application.email}</span>
                </div>
              </div>

              <div>
                <h5 className="mb-3">Currículum Vitae</h5>
                <div className="border rounded p-4 text-center">
                  <FileEarmarkText size={48} className="text-muted mb-3" />
                  <p className="text-muted mb-3">CV del aplicante</p>
                  <button 
                    className="btn btn-primary"
                    onClick={handleDownloadCV}
                  >
                    <Download className="me-2" /> Descargar CV
                  </button>
                </div>
              </div>
            </div>

            <div className="col-md-6">
              <h5 className="mb-3">Acciones</h5>
              <div className="d-grid gap-3">
                {application.estado === 'Pendiente' && (
                  <button
                    className="btn btn-primary d-flex align-items-center justify-content-center"
                    onClick={() => onUpdateStatus(application.id, 'CV visto')}
                  >
                    <Eye className="me-2" /> Marcar CV como visto
                  </button>
                )}
                
                {(application.estado === 'CV visto' || application.estado === 'Pendiente') && (
                  <>
                    <button
                      className="btn btn-success d-flex align-items-center justify-content-center"
                      onClick={() => onUpdateStatus(application.id, 'Finalista')}
                    >
                      <CheckCircle className="me-2" /> Marcar como Finalista
                    </button>
                    <button
                      className="btn btn-danger d-flex align-items-center justify-content-center"
                      onClick={() => onUpdateStatus(application.id, 'Proceso Finalizado')}
                    >
                      <XCircle className="me-2" /> Marcar como No Apto
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const JobHistoryView = ({ jobs, onCreateJob }) => {
  // Función para obtener el nombre del área por ID
  const getAreaNameById = (id) => {
    const area = AREAS_TRABAJO.find(a => a.id === id);
    return area ? area.nombre : 'Desconocido';
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Historial de Puestos</h2>
        <button 
          className="btn btn-primary d-flex align-items-center"
          onClick={onCreateJob}
        >
          <Plus className="me-2" /> Nuevo Puesto
        </button>
      </div>

      <div className="row g-4">
        {jobs.length > 0 ? (
          jobs.map(job => (
            <div key={job.id} className="col-md-6">
              <div className="card h-100">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div>
                      <h3 className="h5 mb-1">{job.nombre}</h3>
                      <p className="text-muted mb-0">{job.empresa}</p>
                    </div>
                    <JobStatusBadge status={job.estado} />
                  </div>

                  <div className="row g-2 mb-3">
                    <div className="col-6">
                      <small className="text-muted d-flex align-items-center">
                        <GeoAlt className="me-2" /> {job.ubicacion}
                      </small>
                    </div>
                    <div className="col-6">
                      <small className="text-muted d-flex align-items-center">
                        <Cash className="me-2" /> Q{job.sueldo.toLocaleString()}/mes
                      </small>
                    </div>
                    <div className="col-6">
                      <small className="text-muted d-flex align-items-center">
                        <Book className="me-2" /> {getAreaNameById(job.areaTrabajoId)}
                      </small>
                    </div>
                    <div className="col-6">
                      <small className="text-muted d-flex align-items-center">
                        <Clock className="me-2" /> {job.jornada}
                      </small>
                    </div>
                    <div className="col-6">
                      <small className="text-muted d-flex align-items-center">
                        <Building className="me-2" /> {job.modalidad}
                      </small>
                    </div>
                    <div className="col-6">
                      <small className="text-muted d-flex align-items-center">
                        <PeopleFill className="me-2" /> {job.aplicaciones} aplicaciones
                      </small>
                    </div>
                    <div className="col-6">
                      <small className="text-muted d-flex align-items-center">
                        <Calendar className="me-2" /> {new Date(job.fechaPublicacion).toLocaleDateString('es-GT')}
                      </small>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-12">
            <div className="card">
              <div className="card-body text-center py-5 text-muted">
                No hay puestos de trabajo publicados
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const JobForm = ({ jobForm, onJobFormChange, onSubmit, onCancel, empresaNombre }) => {
  // Función para obtener el nombre del área por ID
  const getAreaNameById = (id) => {
    const area = AREAS_TRABAJO.find(a => a.id === id);
    return area ? area.nombre : 'Desconocido';
  };

  return (
    <div>
      <button 
        className="btn btn-outline-secondary mb-4 d-flex align-items-center"
        onClick={onCancel}
      >
        <ArrowLeft className="me-2" /> Volver
      </button>

      <div className="card">
        <div className="card-body">
          <h2 className="mb-4">Publicar Nuevo Puesto</h2>

          <form onSubmit={e => { e.preventDefault(); onSubmit(); }}>
            <div className="row g-3 mb-4">
              <div className="col-md-6">
                <label className="form-label">Nombre del puesto *</label>
                <input
                  type="text"
                  className="form-control"
                  name="nombre"
                  value={jobForm.nombre}
                  onChange={onJobFormChange}
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">Área de trabajo *</label>
                <select
                  className="form-select"
                  name="areaTrabajoId"
                  value={jobForm.areaTrabajoId}
                  onChange={onJobFormChange}
                  required
                >
                  <option value="">Seleccione un área</option>
                  {AREAS_TRABAJO.map((area) => (
                    <option key={area.id} value={area.id}>
                      {area.nombre}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label">Ubicación física *</label>
                <input
                  type="text"
                  className="form-control"
                  name="ubicacion"
                  value={jobForm.ubicacion}
                  onChange={onJobFormChange}
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">Empresa *</label>
                <input
                  type="text"
                  className="form-control"
                  name="empresa"
                  value={empresaNombre}
                  readOnly
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">Sueldo mensual (Q) *</label>
                <input
                  type="number"
                  className="form-control"
                  name="sueldo"
                  value={jobForm.sueldo}
                  onChange={onJobFormChange}
                  required
                />
              </div>
              <div className="col-md-3">
                <label className="form-label">Tipo de contrato *</label>
                <select
                  className="form-select"
                  name="tipoContrato"
                  value={jobForm.tipoContrato}
                  onChange={onJobFormChange}
                  required
                >
                  <option value="indefinido">Indefinido</option>
                  <option value="temporal">Temporal</option>
                </select>
              </div>
              <div className="col-md-3">
                <label className="form-label">Jornada laboral *</label>
                <select
                  className="form-select"
                  name="jornada"
                  value={jobForm.jornada}
                  onChange={onJobFormChange}
                  required
                >
                  <option value="tiempo completo">Tiempo completo</option>
                  <option value="medio tiempo">Medio tiempo</option>
                </select>
              </div>
              <div className="col-md-3">
                <label className="form-label">Modalidad *</label>
                <select
                  className="form-select"
                  name="modalidad"
                  value={jobForm.modalidad}
                  onChange={onJobFormChange}
                  required
                >
                  <option value="presencial">Presencial</option>
                  <option value="remoto">Remoto</option>
                  <option value="híbrido">Híbrido</option>
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label">Educación mínima</label>
                <select
                  className="form-select"
                  name="educacionMinima"
                  value={jobForm.educacionMinima}
                  onChange={onJobFormChange}
                >
                  <option value="">Seleccione educación mínima</option>
                  {REQUERIMIENTOS.educacion.map(req => (
                    <option key={req.id} value={req.nombre}>
                      {req.nombre}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label">Años de experiencia</label>
                <select
                  className="form-select"
                  name="experiencia"
                  value={jobForm.experiencia}
                  onChange={onJobFormChange}
                >
                  <option value="">Seleccione años de experiencia</option>
                  {REQUERIMIENTOS.experiencia.map(req => (
                    <option key={req.id} value={req.nombre}>
                      {req.nombre}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label">Idiomas solicitados</label>
                <select
                  className="form-select"
                  name="idiomas"
                  value={jobForm.idiomas}
                  onChange={onJobFormChange}
                >
                  <option value="">Seleccione idiomas requeridos</option>
                  {REQUERIMIENTOS.idiomas.map(req => (
                    <option key={req.id} value={req.nombre}>
                      {req.nombre}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label">Rango de edad</label>
                <select
                  className="form-select"
                  name="rangoEdad"
                  value={jobForm.rangoEdad}
                  onChange={onJobFormChange}
                >
                  <option value="">Seleccione rango de edad</option>
                  {REQUERIMIENTOS.edad.map(req => (
                    <option key={req.id} value={req.nombre}>
                      {req.nombre}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-12">
                <label className="form-label">Descripción extendida *</label>
                <textarea
                  rows={6}
                  className="form-control"
                  name="descripcion"
                  value={jobForm.descripcion}
                  onChange={onJobFormChange}
                  required
                  placeholder="Describe las responsabilidades, beneficios y cualquier información adicional relevante..."
                />
              </div>
            </div>

            <div className="d-flex gap-3">
              <button type="submit" className="btn btn-primary d-flex align-items-center">
                <Plus className="me-2" /> Publicar Puesto
              </button>
              <button type="button" className="btn btn-outline-secondary" onClick={onCancel}>
                Cancelar
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

const EmpresaDashboard = () => {
  const [activeTab, setActiveTab] = useState('aplicaciones');
  const [applications, setApplications] = useState(mockData.applications);
  const [jobs, setJobs] = useState(mockData.jobs);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [showJobForm, setShowJobForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('todos');
  const [empresaData, setEmpresaData] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const [jobForm, setJobForm] = useState({
    nombre: '',
    areaTrabajoId: '',
    ubicacion: '',
    empresa: empresaData.nombre,
    sueldo: '',
    tipoContrato: 'indefinido',
    jornada: 'tiempo completo',
    modalidad: 'presencial',
    descripcion: '',
    educacionMinima: '',
    experiencia: '',
    idiomas: '',
    rangoEdad: ''
  });

  useEffect(() => {
    const token = localStorage.getItem('empresa_token');
    const empresa = localStorage.getItem('empresa_data');
    if (!token || !empresa) {
      navigate('/logineps');
      return;
    }
    
    try {
      setEmpresaData(JSON.parse(empresa));
    } catch (error) {
      console.error('Error parsing empresa data:', error);
      navigate('/logineps');
    }
  }, [navigate]);

  if (!empresaData) {
    return <div>Cargando...</div>;
  }

  const updateApplicationStatus = (id, newStatus) => {
    setApplications(prev => 
      prev.map(app => 
        app.id === id ? { ...app, estado: newStatus } : app
      )
    );
    
    if (newStatus === 'Finalista') {
      const application = applications.find(app => app.id === id);
      alert(`Correo enviado a ${application.nombreCompleto} (${application.email}) como finalista para el puesto de ${application.puesto}`);
    }
    if (newStatus === 'Proceso Finalizado') {
      const application = applications.find(app => app.id === id);
      alert(`Correo enviado a ${application.nombreCompleto} (${application.email}) informando que el proceso ha finalizado`);
    }
  };

  const handleJobFormChange = (e) => {
    const { name, value } = e.target;
    setJobForm(prev => ({ 
      ...prev, 
      [name]: name === 'areaTrabajoId' || name === 'sueldo' ? parseInt(value) || '' : value 
    }));
  };

  const handleCreateJob = () => {
    const newJob = {
      id: jobs.length + 1,
      ...jobForm,
      sueldo: parseInt(jobForm.sueldo),
      fechaPublicacion: new Date().toISOString().split('T')[0],
      estado: 'Activo',
      aplicaciones: 0
    };
    
    setJobs(prev => [...prev, newJob]);
    setJobForm({
      nombre: '',
      areaTrabajoId: '',
      ubicacion: '',
      empresa: empresaData.nombre,
      sueldo: '',
      tipoContrato: 'indefinido',
      jornada: 'tiempo completo',
      modalidad: 'presencial',
      descripcion: '',
      educacionMinima: '',
      experiencia: '',
      idiomas: '',
      rangoEdad: ''
    });
    setShowJobForm(false);
    alert('Puesto de trabajo publicado exitosamente');
  };

  const handleLogout = () => {
    localStorage.removeItem('empresaData');
    navigate('/logineps');
  };

  return (
    <div className="min-vh-100 bg-light">
      <nav className="navbar navbar-expand-lg navbar-light bg-white shadow-sm">
        <div className="container">
          <div className="d-flex align-items-center">
            <Building className="me-2 text-primary" size={24} />
            <span className="navbar-brand fw-bold">Panel de Empresa - {empresaData.nombre}</span>
          </div>
          
          <div className="d-flex align-items-center">
            <ul className="navbar-nav me-3">
              <li className="nav-item">
                <button
                  className={`nav-link ${activeTab === 'aplicaciones' ? 'active fw-bold' : ''}`}
                  onClick={() => setActiveTab('aplicaciones')}
                >
                  <PeopleFill className="me-1" /> Aplicaciones
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`nav-link ${activeTab === 'puestos' ? 'active fw-bold' : ''}`}
                  onClick={() => setActiveTab('puestos')}
                >
                  <FileEarmarkText className="me-1" /> Mis Puestos
                </button>
              </li>
            </ul>
            
            <button 
              className="btn btn-outline-danger d-flex align-items-center"
              onClick={handleLogout}
            >
              <BoxArrowRight className="me-1" /> Cerrar Sesión
            </button>
          </div>
        </div>
      </nav>

      <main className="container py-4">
        {selectedApplication ? (
          <ApplicationDetail 
            application={selectedApplication} 
            onBack={() => setSelectedApplication(null)}
            onUpdateStatus={updateApplicationStatus}
          />
        ) : showJobForm ? (
          <JobForm 
            jobForm={jobForm}
            onJobFormChange={handleJobFormChange}
            onSubmit={handleCreateJob}
            onCancel={() => setShowJobForm(false)}
            empresaNombre={empresaData.nombre}
          />
        ) : activeTab === 'aplicaciones' ? (
          <ApplicationsView 
            applications={applications}
            searchTerm={searchTerm}
            filterStatus={filterStatus}
            onSearchChange={(e) => setSearchTerm(e.target.value)}
            onFilterChange={(e) => setFilterStatus(e.target.value)}
            onSelectApplication={setSelectedApplication}
          />
        ) : (
          <JobHistoryView 
            jobs={jobs}
            onCreateJob={() => setShowJobForm(true)}
          />
        )}
      </main>
    </div>
  );
};

export default EmpresaDashboard;