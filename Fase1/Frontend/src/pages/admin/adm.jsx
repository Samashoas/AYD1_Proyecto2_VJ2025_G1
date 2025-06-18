import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PeopleFill, Building, CheckCircle, XCircle, List, FileEarmarkBarGraph, Gear, BoxArrowRight, Envelope,Telephone, GeoAlt, Briefcase, PersonX, PersonCheck} from 'react-bootstrap-icons';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

// Datos de ejemplo
const mockData = {
  empresasPendientes: [
    {
      id: 1,
      nombre: 'TechSolutions GT',
      nit: '1234567-8',
      direccion: '15 calle 10-25 zona 10, Ciudad de Guatemala',
      telefono: '12345678',
      giro: 'Tecnología',
      email: 'contacto@techsolutionsgt.com'
    },
    {
      id: 2,
      nombre: 'Alimentos Saludables SA',
      nit: '7654321-9',
      direccion: '5ta avenida 8-40 zona 1, Mixco',
      telefono: '87654321',
      giro: 'Alimentos',
      email: 'info@alimentossaludables.com'
    }
  ],
  empresasAprobadas: [
    {
      id: 3,
      nombre: 'Construcciones Modernas',
      nit: '9876543-2',
      direccion: '12 calle 1-25 zona 7, Guatemala',
      telefono: '23456789',
      giro: 'Construcción',
      email: 'construcciones@modernas.com',
      fechaAprobacion: '2025-05-15'
    }
  ],
  usuarios: [
    {
      id: 1,
      nombre: 'Juan Pérez',
      email: 'juan.perez@email.com',
      fechaRegistro: '2025-06-01',
      estado: 'activo'
    },
    {
      id: 2,
      nombre: 'María González',
      email: 'maria.gonzalez@email.com',
      fechaRegistro: '2025-06-05',
      estado: 'activo'
    }
  ],
  reportes: {
    empresasTop: [
      { nombre: 'TechCorp Guatemala', vacantes: 15 },
      { nombre: 'DataInsights SA', vacantes: 8 },
      { nombre: 'Construcciones Modernas', vacantes: 6 }
    ],
    categoriasTop: [
      { nombre: 'Desarrollo de Software', busquedas: 120 },
      { nombre: 'Análisis de Datos', busquedas: 85 },
      { nombre: 'Diseño Gráfico', busquedas: 65 }
    ]
  }
};

// Componentes reutilizables
const StatusBadge = ({ status }) => {
  const statusClasses = {
    'pendiente': 'bg-warning text-dark',
    'activo': 'bg-success text-white',
    'inactivo': 'bg-secondary text-white',
    'rechazado': 'bg-danger text-white'
  };

  return (
    <span className={`badge ${statusClasses[status] || 'bg-secondary'}`}>
      {status.toUpperCase()}
    </span>
  );
};

const ActionButton = ({ icon: Icon, label, variant = 'primary', onClick }) => (
  <button 
    className={`btn btn-${variant} btn-sm d-flex align-items-center me-2`}
    onClick={onClick}
  >
    <Icon className="me-1" /> {label}
  </button>
);

// Vistas
const EmpresasPendientesView = ({ empresas, onAprobar, onRechazar }) => (
  <div className="card mb-4">
    <div className="card-header bg-white">
      <h3 className="mb-0 d-flex align-items-center">
        <List className="me-2" /> Empresas Pendientes de Aprobación
      </h3>
    </div>
    <div className="table-responsive">
      <table className="table table-hover mb-0">
        <thead className="table-light">
          <tr>
            <th>Nombre</th>
            <th>NIT</th>
            <th>Dirección</th>
            <th>Teléfono</th>
            <th>Giro</th>
            <th>Email</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {empresas.length > 0 ? (
            empresas.map(empresa => (
              <tr key={empresa.id}>
                <td className="fw-semibold">{empresa.nombre}</td>
                <td>{empresa.nit}</td>
                <td>
                  <small className="d-flex align-items-center">
                    <GeoAlt className="me-1" /> {empresa.direccion}
                  </small>
                </td>
                <td>
                  <small className="d-flex align-items-center">
                    <Telephone className="me-1" /> {empresa.telefono}
                  </small>
                </td>
                <td>
                  <small className="d-flex align-items-center">
                    <Briefcase className="me-1" /> {empresa.giro}
                  </small>
                </td>
                <td>
                  <small className="d-flex align-items-center">
                    <Envelope className="me-1" /> {empresa.email}
                  </small>
                </td>
                <td>
                  <div className="d-flex">
                    <ActionButton 
                      icon={CheckCircle} 
                      label="Aprobar" 
                      variant="success"
                      onClick={() => onAprobar(empresa.id)}
                    />
                    <ActionButton 
                      icon={XCircle} 
                      label="Rechazar" 
                      variant="danger"
                      onClick={() => onRechazar(empresa.id)}
                    />
                  </div>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="7" className="text-center py-4 text-muted">
                No hay empresas pendientes de aprobación
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  </div>
);

const EmpresasAprobadasView = ({ empresas, onDarDeBaja }) => (
  <div className="card mb-4">
    <div className="card-header bg-white">
      <h3 className="mb-0 d-flex align-items-center">
        <Building className="me-2" /> Empresas Aprobadas
      </h3>
    </div>
    <div className="table-responsive">
      <table className="table table-hover mb-0">
        <thead className="table-light">
          <tr>
            <th>Nombre</th>
            <th>NIT</th>
            <th>Email</th>
            <th>Fecha Aprobación</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {empresas.length > 0 ? (
            empresas.map(empresa => (
              <tr key={empresa.id}>
                <td className="fw-semibold">{empresa.nombre}</td>
                <td>{empresa.nit}</td>
                <td>{empresa.email}</td>
                <td>{new Date(empresa.fechaAprobacion).toLocaleDateString('es-GT')}</td>
                <td>
                  <ActionButton 
                    icon={PersonX} 
                    label="Dar de baja" 
                    variant="danger"
                    onClick={() => onDarDeBaja(empresa.id)}
                  />
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="5" className="text-center py-4 text-muted">
                No hay empresas aprobadas
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  </div>
);

const UsuariosView = ({ usuarios, onDarDeBaja }) => (
  <div className="card mb-4">
    <div className="card-header bg-white">
      <h3 className="mb-0 d-flex align-items-center">
        <PeopleFill className="me-2" /> Usuarios Registrados
      </h3>
    </div>
    <div className="table-responsive">
      <table className="table table-hover mb-0">
        <thead className="table-light">
          <tr>
            <th>Nombre</th>
            <th>Email</th>
            <th>Fecha Registro</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {usuarios.length > 0 ? (
            usuarios.map(usuario => (
              <tr key={usuario.id}>
                <td className="fw-semibold">{usuario.nombre}</td>
                <td>{usuario.email}</td>
                <td>{new Date(usuario.fechaRegistro).toLocaleDateString('es-GT')}</td>
                <td><StatusBadge status={usuario.estado} /></td>
                <td>
                  <ActionButton 
                    icon={PersonX} 
                    label="Dar de baja" 
                    variant="danger"
                    onClick={() => onDarDeBaja(usuario.id)}
                  />
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="5" className="text-center py-4 text-muted">
                No hay usuarios registrados
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  </div>
);

const ReportesView = ({ reportes }) => (
  <div className="card mb-4">
    <div className="card-header bg-white">
      <h3 className="mb-0 d-flex align-items-center">
        <FileEarmarkBarGraph className="me-2" /> Reportes
      </h3>
    </div>
    <div className="card-body">
      <div className="row">
        <div className="col-md-6 mb-4">
          <h4>Empresas con más vacantes publicadas</h4>
          <div style={{ height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={reportes.empresasTop}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="nombre" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="vacantes" fill="#0d6efd" name="Vacantes publicadas" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="col-md-6 mb-4">
          <h4>Categorías más buscadas</h4>
          <div style={{ height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={reportes.categoriasTop}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="nombre" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="busquedas" fill="#198754" name="Búsquedas" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      <div className="d-flex justify-content-end">
        <button className="btn btn-primary">
          <FileEarmarkBarGraph className="me-2" /> Exportar Reportes
        </button>
      </div>
    </div>
  </div>
);

// Componente principal
const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('empresasPendientes');
  const [empresasPendientes, setEmpresasPendientes] = useState(mockData.empresasPendientes);
  const [empresasAprobadas, setEmpresasAprobadas] = useState(mockData.empresasAprobadas);
  const [usuarios, setUsuarios] = useState(mockData.usuarios);
  const navigate = useNavigate();

  const aprobarEmpresa = (id) => {
    const empresa = empresasPendientes.find(e => e.id === id);
    setEmpresasPendientes(empresasPendientes.filter(e => e.id !== id));
    setEmpresasAprobadas([...empresasAprobadas, {
      ...empresa,
      fechaAprobacion: new Date().toISOString().split('T')[0]
    }]);
    alert(`Empresa ${empresa.nombre} aprobada correctamente`);
  };

  const rechazarEmpresa = (id) => {
    const empresa = empresasPendientes.find(e => e.id === id);
    setEmpresasPendientes(empresasPendientes.filter(e => e.id !== id));
    alert(`Empresa ${empresa.nombre} rechazada`);
  };

  const darDeBajaEmpresa = (id) => {
    const empresa = empresasAprobadas.find(e => e.id === id);
    setEmpresasAprobadas(empresasAprobadas.filter(e => e.id !== id));
    alert(`Empresa ${empresa.nombre} dada de baja`);
  };

  const darDeBajaUsuario = (id) => {
    setUsuarios(usuarios.map(u => 
      u.id === id ? { ...u, estado: 'inactivo' } : u
    ));
    alert('Usuario dado de baja');
  };

  const handleLogout = () => {
    navigate('/loginadmin');
  };

  return (
    <div className="min-vh-100 bg-light">
      <nav className="navbar navbar-expand-lg navbar-light bg-white shadow-sm">
        <div className="container">
          <div className="d-flex align-items-center">
            <Gear className="me-2 text-primary" size={24} />
            <span className="navbar-brand fw-bold">Panel de Administrador</span>
          </div>
          
          <div className="d-flex align-items-center">
            <ul className="navbar-nav me-3">
              <li className="nav-item">
                <button
                  className={`nav-link ${activeTab === 'empresasPendientes' ? 'active fw-bold' : ''}`}
                  onClick={() => setActiveTab('empresasPendientes')}
                >
                  <List className="me-1" /> Pendientes
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`nav-link ${activeTab === 'empresasAprobadas' ? 'active fw-bold' : ''}`}
                  onClick={() => setActiveTab('empresasAprobadas')}
                >
                  <Building className="me-1" /> Empresas
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`nav-link ${activeTab === 'usuarios' ? 'active fw-bold' : ''}`}
                  onClick={() => setActiveTab('usuarios')}
                >
                  <PeopleFill className="me-1" /> Usuarios
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`nav-link ${activeTab === 'reportes' ? 'active fw-bold' : ''}`}
                  onClick={() => setActiveTab('reportes')}
                >
                  <FileEarmarkBarGraph className="me-1" /> Reportes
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
        {activeTab === 'empresasPendientes' && (
          <EmpresasPendientesView 
            empresas={empresasPendientes} 
            onAprobar={aprobarEmpresa}
            onRechazar={rechazarEmpresa}
          />
        )}
        
        {activeTab === 'empresasAprobadas' && (
          <EmpresasAprobadasView 
            empresas={empresasAprobadas} 
            onDarDeBaja={darDeBajaEmpresa}
          />
        )}
        
        {activeTab === 'usuarios' && (
          <UsuariosView 
            usuarios={usuarios} 
            onDarDeBaja={darDeBajaUsuario}
          />
        )}
        
        {activeTab === 'reportes' && (
          <ReportesView 
            reportes={mockData.reportes} 
          />
        )}
      </main>
    </div>
  );
};

// npm install recharts
// se supone que aqui se debe de cargar el archivo de la contraseña hasheada 
export default AdminDashboard;