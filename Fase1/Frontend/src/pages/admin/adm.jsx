import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PeopleFill, Building, CheckCircle, XCircle, List, FileEarmarkBarGraph, Gear, BoxArrowRight, Envelope, Telephone, GeoAlt, Briefcase, PersonX, PersonCheck, ExclamationTriangle } from 'react-bootstrap-icons';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { empresasApi, usuariosApi } from '../../services/adminApi';
import { Modal, Button as BootstrapButton, Spinner, Alert } from 'react-bootstrap';

const ActionButton = ({ icon: Icon, label, variant = 'primary', onClick, disabled = false }) => (
  <button 
    className={`btn btn-${variant} btn-sm d-flex align-items-center me-2`}
    onClick={onClick}
    disabled={disabled}
  >
    <Icon className="me-1" /> {label}
  </button>
);

// Modal de confirmación
const ConfirmModal = ({ show, title, message, onConfirm, onCancel, confirmVariant = 'danger' }) => (
  <Modal show={show} onHide={onCancel} centered>
    <Modal.Header closeButton>
      <Modal.Title className="d-flex align-items-center">
        <ExclamationTriangle className="me-2 text-warning" />
        {title}
      </Modal.Title>
    </Modal.Header>
    <Modal.Body>
      <p>{message}</p>
    </Modal.Body>
    <Modal.Footer>
      <BootstrapButton variant="secondary" onClick={onCancel}>
        Cancelar
      </BootstrapButton>
      <BootstrapButton variant={confirmVariant} onClick={onConfirm}>
        Confirmar
      </BootstrapButton>
    </Modal.Footer>
  </Modal>
);

// Vistas
const EmpresasPendientesView = ({ empresas, onAprobar, onRechazar, loading, error }) => (
  <div className="card mb-4">
    <div className="card-header bg-white">
      <h3 className="mb-0 d-flex align-items-center">
        <List className="me-2" /> Empresas Pendientes de Aprobación
        {loading && <Spinner animation="border" size="sm" className="ms-2" />}
      </h3>
    </div>
    {error && <Alert variant="danger" className="m-3">{error}</Alert>}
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
          {loading ? (
            <tr>
              <td colSpan="7" className="text-center py-4">
                <Spinner animation="border" role="status">
                  <span className="visually-hidden">Cargando...</span>
                </Spinner>
              </td>
            </tr>
          ) : empresas.length > 0 ? (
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
                    <Briefcase className="me-1" /> {empresa.tipo_negocio}
                  </small>
                </td>
                <td>
                  <small className="d-flex align-items-center">
                    <Envelope className="me-1" /> {empresa.correo}
                  </small>
                </td>
                <td>
                  <div className="d-flex">
                    <ActionButton 
                      icon={CheckCircle} 
                      label="Aprobar" 
                      variant="success"
                      onClick={() => onAprobar(empresa)}
                    />
                    <ActionButton 
                      icon={XCircle} 
                      label="Rechazar" 
                      variant="danger"
                      onClick={() => onRechazar(empresa)}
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

const EmpresasAprobadasView = ({ empresas, onDarDeBaja, loading, error }) => (
  <div className="card mb-4">
    <div className="card-header bg-white">
      <h3 className="mb-0 d-flex align-items-center">
        <Building className="me-2" /> Empresas Aprobadas
        {loading && <Spinner animation="border" size="sm" className="ms-2" />}
      </h3>
    </div>
    {error && <Alert variant="danger" className="m-3">{error}</Alert>}
    <div className="table-responsive">
      <table className="table table-hover mb-0">
        <thead className="table-light">
          <tr>
            <th>Nombre</th>
            <th>NIT</th>
            <th>Email</th>
            <th>Teléfono</th>
            <th>Giro</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan="6" className="text-center py-4">
                <Spinner animation="border" role="status">
                  <span className="visually-hidden">Cargando...</span>
                </Spinner>
              </td>
            </tr>
          ) : empresas.length > 0 ? (
            empresas.map(empresa => (
              <tr key={empresa.id}>
                <td className="fw-semibold">{empresa.nombre}</td>
                <td>{empresa.nit}</td>
                <td>{empresa.correo}</td>
                <td>{empresa.telefono}</td>
                <td>{empresa.tipo_negocio}</td>
                <td>
                  <ActionButton 
                    icon={PersonX} 
                    label="Dar de baja" 
                    variant="danger"
                    onClick={() => onDarDeBaja(empresa)}
                  />
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="6" className="text-center py-4 text-muted">
                No hay empresas aprobadas
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  </div>
);

const UsuariosView = ({ usuarios, onDarDeBaja, loading, error }) => (
  <div className="card mb-4">
    <div className="card-header bg-white">
      <h3 className="mb-0 d-flex align-items-center">
        <PeopleFill className="me-2" /> Usuarios Registrados
        {loading && <Spinner animation="border" size="sm" className="ms-2" />}
      </h3>
    </div>
    {error && <Alert variant="danger" className="m-3">{error}</Alert>}
    <div className="table-responsive">
      <table className="table table-hover mb-0">
        <thead className="table-light">
          <tr>
            <th>Nombre</th>
            <th>Email</th>
            <th>CUI</th>
            <th>Teléfono</th>
            <th>Género</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan="6" className="text-center py-4">
                <Spinner animation="border" role="status">
                  <span className="visually-hidden">Cargando...</span>
                </Spinner>
              </td>
            </tr>
          ) : usuarios.length > 0 ? (
            usuarios.map(usuario => (
              <tr key={usuario.id}>
                <td className="fw-semibold">{usuario.nombre} {usuario.apellido}</td>
                <td>{usuario.correo}</td>
                <td>{usuario.cui}</td>
                <td>{usuario.telefono}</td>
                <td className="text-capitalize">{usuario.genero}</td>
                <td>
                  <ActionButton 
                    icon={PersonX} 
                    label="Dar de baja" 
                    variant="danger"
                    onClick={() => onDarDeBaja(usuario)}
                  />
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="6" className="text-center py-4 text-muted">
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
      <div className="text-center py-5">
        <FileEarmarkBarGraph size={48} className="text-muted mb-3" />
        <h5 className="text-muted">Reportes en Desarrollo</h5>
        <p className="text-muted">Esta funcionalidad estará disponible próximamente</p>
      </div>
    </div>
  </div>
);

// Componente principal
const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('empresasPendientes');
  const [empresasPendientes, setEmpresasPendientes] = useState([]);
  const [empresasAprobadas, setEmpresasAprobadas] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [adminToken, setAdminToken] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalConfig, setModalConfig] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    // Verificar autenticación
    const token = localStorage.getItem('admin_token');
    if (!token) {
      navigate('/loginad');
      return;
    }
    setAdminToken(token);
    
    // Cargar datos iniciales
    loadData('empresasPendientes');
  }, [navigate]);

  useEffect(() => {
    if (adminToken) {
      loadData(activeTab);
    }
  }, [activeTab, adminToken]);

  const loadData = async (tab) => {
    if (!adminToken) return;
    
    setLoading(true);
    setError('');
    
    try {
      switch(tab) {
        case 'empresasPendientes':
          const pendientes = await empresasApi.getPendientes(adminToken);
          setEmpresasPendientes(pendientes.empresas || []);
          break;
        case 'empresasAprobadas':
          const aprobadas = await empresasApi.getAceptadas(adminToken);
          setEmpresasAprobadas(aprobadas.empresas || []);
          break;
        case 'usuarios':
          const usuariosData = await usuariosApi.getUsuarios(adminToken);
          setUsuarios(usuariosData.usuarios || []);
          break;
      }
    } catch (err) {
      setError(err.message || 'Error al cargar los datos');
      if (err.message.includes('token') || err.message.includes('autenticación')) {
        localStorage.removeItem('admin_token');
        navigate('/loginad');
      }
    } finally {
      setLoading(false);
    }
  };

  const showConfirmModal = (config) => {
    setModalConfig(config);
    setShowModal(true);
  };

  const hideModal = () => {
    setShowModal(false);
    setModalConfig({});
  };

  const aprobarEmpresa = (empresa) => {
    showConfirmModal({
      title: 'Aprobar Empresa',
      message: `¿Estás seguro de que deseas aprobar la empresa "${empresa.nombre}"?`,
      confirmVariant: 'success',
      onConfirm: async () => {
        try {
          await empresasApi.aprobar(adminToken, empresa.id, true);
          await loadData('empresasPendientes');
          hideModal();
        } catch (err) {
          setError(err.message || 'Error al aprobar la empresa');
          hideModal();
        }
      }
    });
  };

  const rechazarEmpresa = (empresa) => {
    showConfirmModal({
      title: 'Rechazar Empresa',
      message: `¿Estás seguro de que deseas rechazar la empresa "${empresa.nombre}"?`,
      confirmVariant: 'danger',
      onConfirm: async () => {
        try {
          await empresasApi.aprobar(adminToken, empresa.id, false);
          await loadData('empresasPendientes');
          hideModal();
        } catch (err) {
          setError(err.message || 'Error al rechazar la empresa');
          hideModal();
        }
      }
    });
  };

  const darDeBajaEmpresa = (empresa) => {
    showConfirmModal({
      title: 'Dar de Baja Empresa',
      message: `¿Estás seguro de que deseas dar de baja la empresa "${empresa.nombre}"? Esta acción no se puede deshacer.`,
      confirmVariant: 'danger',
      onConfirm: async () => {
        try {
          await empresasApi.darDeBaja(adminToken, empresa.id);
          await loadData('empresasAprobadas');
          hideModal();
        } catch (err) {
          setError(err.message || 'Error al dar de baja la empresa');
          hideModal();
        }
      }
    });
  };

  const darDeBajaUsuario = (usuario) => {
    showConfirmModal({
      title: 'Dar de Baja Usuario',
      message: `¿Estás seguro de que deseas dar de baja el usuario "${usuario.nombre} ${usuario.apellido}"? Esta acción no se puede deshacer.`,
      confirmVariant: 'danger',
      onConfirm: async () => {
        try {
          await usuariosApi.darDeBaja(adminToken, usuario.id);
          await loadData('usuarios');
          hideModal();
        } catch (err) {
          setError(err.message || 'Error al dar de baja el usuario');
          hideModal();
        }
      }
    });
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_data');
    navigate('/loginad');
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
            loading={loading}
            error={error}
          />
        )}
        
        {activeTab === 'empresasAprobadas' && (
          <EmpresasAprobadasView 
            empresas={empresasAprobadas} 
            onDarDeBaja={darDeBajaEmpresa}
            loading={loading}
            error={error}
          />
        )}
        
        {activeTab === 'usuarios' && (
          <UsuariosView 
            usuarios={usuarios} 
            onDarDeBaja={darDeBajaUsuario}
            loading={loading}
            error={error}
          />
        )}
        
        {activeTab === 'reportes' && (
          <ReportesView reportes={{}} />
        )}
      </main>

      {/* Modal de confirmación */}
      <ConfirmModal 
        show={showModal}
        title={modalConfig.title}
        message={modalConfig.message}
        confirmVariant={modalConfig.confirmVariant}
        onConfirm={modalConfig.onConfirm}
        onCancel={hideModal}
      />
    </div>
  );
};

export default AdminDashboard;