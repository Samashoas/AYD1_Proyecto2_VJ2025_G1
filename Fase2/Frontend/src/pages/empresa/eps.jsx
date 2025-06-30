import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Button, Table, Badge, Tabs, Tab, Spinner, Alert, Form, InputGroup, Modal } from 'react-bootstrap';
import { FaSignOutAlt, FaPlus, FaEye, FaDownload, FaSearch, FaFilter, FaStar, FaCheck, FaTimes } from 'react-icons/fa';
import { empleosEmpresaApi, aplicacionesEmpresaApi } from '../../services/empresaApi';
import CVViewer from './CVViewer'; // Corregir la ruta

const EmpresaDashboard = () => {
  const navigate = useNavigate();
  
  // Estados existentes
  const [activeTab, setActiveTab] = useState('aplicaciones');
  const [aplicaciones, setAplicaciones] = useState([]);
  const [empleos, setEmpleos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [empresaData, setEmpresaData] = useState(null);
  
  // Estados para filtros
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  
  // Estados para CV viewer
  const [showCVViewer, setShowCVViewer] = useState(false);
  const [selectedAplicacion, setSelectedAplicacion] = useState(null);
  
  // Estados para detalles de aplicación
  const [showDetallesModal, setShowDetallesModal] = useState(false);
  const [detallesAplicacion, setDetallesAplicacion] = useState(null);
  const [loadingDetalles, setLoadingDetalles] = useState(false);

  // Cargar datos iniciales
  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem('empresa_token');
      if (!token) {
        navigate('/login-empresa');
        return;
      }

      // Cargar aplicaciones y empleos en paralelo
      const [aplicacionesResponse, empleosResponse] = await Promise.all([
        aplicacionesEmpresaApi.obtenerAplicaciones(token),
        empleosEmpresaApi.obtenerHistorial()
      ]);

      setAplicaciones(aplicacionesResponse.aplicaciones || []);
      setEmpleos(empleosResponse.empleos || []);

      // Obtener datos de la empresa del token (si están disponibles)
      const empresaInfo = JSON.parse(localStorage.getItem('empresa_data') || '{}');
      setEmpresaData(empresaInfo);

    } catch (err) {
      console.error('Error cargando datos:', err);
      setError(err.message || 'Error al cargar los datos');
      
      // Si el error es de autenticación, redirigir al login
      if (err.message.includes('Token') || err.message.includes('401')) {
        localStorage.removeItem('empresa_token');
        localStorage.removeItem('empresa_data');
        navigate('/login-empresa');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('empresa_token');
    localStorage.removeItem('empresa_data');
    navigate('/');
  };

  // Función para ver CV
  const handleVerCV = (aplicacion) => {
    console.log('Ver CV para aplicación:', aplicacion);
    setSelectedAplicacion(aplicacion);
    setShowCVViewer(true);
  };

  // Función para descargar CV (callback)
  const handleCVDownloaded = () => {
    console.log('CV descargado, actualizando estado...');
    // Actualizar el estado de la aplicación como "visto"
    if (selectedAplicacion) {
      setAplicaciones(prevAplicaciones => 
        prevAplicaciones.map(app => 
          app.id === selectedAplicacion.id 
            ? { ...app, estado_cv: 'visto' }
            : app
        )
      );
    }
  };

  // Función para ver detalles completos
  const handleVerDetalles = async (aplicacion) => {
    try {
      setLoadingDetalles(true);
      setShowDetallesModal(true);
      
      const token = localStorage.getItem('empresa_token');
      const response = await aplicacionesEmpresaApi.obtenerDetallesAplicacion(token, aplicacion.id);
      setDetallesAplicacion(response.aplicacion);
      
    } catch (err) {
      console.error('Error cargando detalles:', err);
      setError('Error al cargar detalles de la aplicación');
    } finally {
      setLoadingDetalles(false);
    }
  };

  // Función para marcar como finalista
  const handleMarcarFinalista = async (aplicacionId) => {
    try {
      const token = localStorage.getItem('empresa_token');
      await aplicacionesEmpresaApi.marcarFinalista(token, aplicacionId);
      
      // Actualizar estado local
      setAplicaciones(prevAplicaciones => 
        prevAplicaciones.map(app => 
          app.id === aplicacionId 
            ? { ...app, estado: 'Finalista' }
            : app
        )
      );
      
      alert('Aplicante marcado como finalista exitosamente');
    } catch (err) {
      console.error('Error marcando como finalista:', err);
      alert('Error al marcar como finalista: ' + err.message);
    }
  };

  // Función para finalizar proceso
  const handleFinalizarProceso = async (aplicacionId) => {
    if (!confirm('¿Está seguro de que desea finalizar el proceso para este aplicante?')) {
      return;
    }

    try {
      const token = localStorage.getItem('empresa_token');
      await aplicacionesEmpresaApi.finalizarProceso(token, aplicacionId);
      
      // Actualizar estado local
      setAplicaciones(prevAplicaciones => 
        prevAplicaciones.map(app => 
          app.id === aplicacionId 
            ? { ...app, estado: 'Proceso Finalizado' }
            : app
        )
      );
      
      alert('Proceso finalizado exitosamente');
    } catch (err) {
      console.error('Error finalizando proceso:', err);
      alert('Error al finalizar el proceso: ' + err.message);
    }
  };

  // Filtrar aplicaciones
  const aplicacionesFiltradas = aplicaciones.filter(aplicacion => {
    const matchesSearch = aplicacion.nombreCompleto?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         aplicacion.puesto?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === '' || aplicacion.estado === filterStatus;
    return matchesSearch && matchesStatus;
  });

  // Función para obtener el color del badge según el estado
  const getEstadoBadge = (estado) => {
    switch (estado) {
      case 'Pendiente':
        return 'warning';
      case 'Finalista':
        return 'success';
      case 'Proceso Finalizado':
        return 'secondary';
      case 'Cancelado':
        return 'danger';
      default:
        return 'primary';
    }
  };

  if (loading) {
    return (
      <Container fluid className="py-4">
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-3">Cargando panel de empresa...</p>
        </div>
      </Container>
    );
  }

  return (
    <Container fluid className="py-4">
      {/* Header */}
    <Row className="mb-4">
      <Col>
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <h1 className="mb-0">Panel de Empresa</h1>
            <p className="text-muted mb-0">
              Bienvenido, {empresaData?.nombre || 'Empresa'}
            </p>
          </div>
          <div className="d-flex gap-2"> {/* Contenedor para los botones */}
            <Button 
              variant="outline-primary" 
              onClick={() => navigate('/empresa/perfilemp')}
            >
              Editar Perfil
            </Button>
            <Button variant="outline-danger" onClick={handleLogout}>
              <FaSignOutAlt className="me-2" />
              Cerrar Sesión
            </Button>
          </div>
        </div>
      </Col>
    </Row>

      {/* Error global */}
      {error && (
        <Alert variant="danger" className="mb-4" dismissible onClose={() => setError(null)}>
          <strong>Error:</strong> {error}
        </Alert>
      )}

      {/* Tabs */}
      <Tabs activeKey={activeTab} onSelect={(k) => setActiveTab(k)} className="mb-4">
        <Tab eventKey="aplicaciones" title={`Aplicaciones Recibidas (${aplicaciones.length})`}>
          <Card>
            <Card.Header>
              <Row className="align-items-center">
                <Col>
                  <h5 className="mb-0">Aplicaciones Recibidas</h5>
                </Col>
                <Col md={4}>
                  <InputGroup>
                    <InputGroup.Text>
                      <FaSearch />
                    </InputGroup.Text>
                    <Form.Control
                      type="text"
                      placeholder="Buscar por nombre o puesto..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </InputGroup>
                </Col>
                <Col md={3}>
                  <Form.Select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                  >
                    <option value="">Todos los estados</option>
                    <option value="Pendiente">Pendiente</option>
                    <option value="Finalista">Finalista</option>
                    <option value="Proceso Finalizado">Proceso Finalizado</option>
                    <option value="Cancelado">Cancelado</option>
                  </Form.Select>
                </Col>
              </Row>
            </Card.Header>
            
            <Card.Body>
              <div className="table-responsive">
                <Table hover>
                  <thead>
                    <tr>
                      <th>Fecha</th>
                      <th>Nombre Completo</th>
                      <th>Puesto</th>
                      <th>Estado</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {aplicacionesFiltradas.map((aplicacion) => (
                      <tr key={aplicacion.id}>
                        <td>
                          {aplicacion.fecha ? new Date(aplicacion.fecha).toLocaleDateString('es-GT', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          }) : 'N/A'}
                        </td>
                        <td className="fw-bold">{aplicacion.nombreCompleto || 'N/A'}</td>
                        <td>{aplicacion.puesto || 'N/A'}</td>
                        <td>
                          <Badge bg={getEstadoBadge(aplicacion.estado)}>
                            {aplicacion.estado || 'N/A'}
                          </Badge>
                        </td>
                        <td>
                          <div className="d-flex gap-2">
                            <Button
                              variant="outline-primary"
                              size="sm"
                              onClick={() => handleVerDetalles(aplicacion)}
                              title="Ver detalles"
                            >
                              <FaEye />
                            </Button>
                            <Button
                              variant="outline-success"
                              size="sm"
                              onClick={() => handleVerCV(aplicacion)}
                              title="Ver CV"
                            >
                              <FaDownload />
                            </Button>
                            {aplicacion.estado === 'Pendiente' && (
                              <>
                                <Button
                                  variant="outline-warning"
                                  size="sm"
                                  onClick={() => handleMarcarFinalista(aplicacion.id)}
                                  title="Marcar como finalista"
                                >
                                  <FaStar />
                                </Button>
                                <Button
                                  variant="outline-secondary"
                                  size="sm"
                                  onClick={() => handleFinalizarProceso(aplicacion.id)}
                                  title="Finalizar proceso"
                                >
                                  <FaTimes />
                                </Button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
                
                {aplicacionesFiltradas.length === 0 && (
                  <div className="text-center py-5">
                    <p className="text-muted">
                      {aplicaciones.length === 0 
                        ? 'No hay aplicaciones recibidas todavía' 
                        : 'No hay aplicaciones que coincidan con los filtros'
                      }
                    </p>
                    {aplicaciones.length === 0 && (
                      <Button variant="outline-primary" onClick={() => setActiveTab('empleos')}>
                        Ver mis empleos publicados
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </Card.Body>
          </Card>
        </Tab>

        <Tab eventKey="empleos" title={`Mis Empleos (${empleos.length})`}>
          <Card>
            <Card.Header>
              <div className="d-flex justify-content-between align-items-center">
                <h5 className="mb-0">Empleos Publicados</h5>
                <Button 
                  variant="primary" 
                  onClick={() => navigate('/empresa/publicar-puesto')} // RUTA CORREGIDA
                >
                  <FaPlus className="me-2" />
                  Publicar Nuevo Empleo
                </Button>
              </div>
            </Card.Header>
            <Card.Body>
              {empleos.length === 0 ? (
                <div className="text-center py-5">
                  <p className="text-muted">No tienes empleos publicados todavía</p>
                  <Button 
                    variant="primary" 
                    onClick={() => navigate('/empresa/publicar-puesto')} // RUTA CORREGIDA
                  >
                    <FaPlus className="me-2" />
                    Publicar tu primer empleo
                  </Button>
                </div>
              ) : (
                <div className="table-responsive">
                  <Table hover>
                    <thead>
                      <tr>
                        <th>Puesto</th>
                        <th>Sueldo</th>
                        <th>Área</th>
                        <th>Aplicaciones</th>
                        <th>Estado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {empleos.map((empleo) => (
                        <tr key={empleo.id}>
                          <td className="fw-bold">{empleo.nombre_puesto}</td>
                          <td>Q{empleo.sueldo?.toLocaleString()}</td>
                          <td>{empleo.area_trabajo}</td>
                          <td>
                            <Badge bg="info">
                              {empleo.total_aplicaciones || 0} aplicaciones
                            </Badge>
                          </td>
                          <td>
                            <Badge bg={empleo.estado === 'Activo' ? 'success' : 'secondary'}>
                              {empleo.estado || 'Activo'}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              )}
            </Card.Body>
          </Card>
        </Tab>
      </Tabs>

      {/* CV Viewer Modal */}
      <CVViewer
        show={showCVViewer}
        onHide={() => setShowCVViewer(false)}
        aplicacionId={selectedAplicacion?.id}
        nombreCompleto={selectedAplicacion?.nombreCompleto}
        puesto={selectedAplicacion?.puesto}
        onDownload={handleCVDownloaded}
      />

      {/* Modal de Detalles */}
      <Modal show={showDetallesModal} onHide={() => setShowDetallesModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Detalles de la Aplicación</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {loadingDetalles ? (
            <div className="text-center py-4">
              <Spinner animation="border" variant="primary" />
              <p className="mt-3">Cargando detalles...</p>
            </div>
          ) : detallesAplicacion ? (
            <Row>
              <Col md={6}>
                <h6>Información del Aplicante</h6>
                <p><strong>Nombre:</strong> {detallesAplicacion.aplicante?.nombre_completo}</p>
                <p><strong>Correo:</strong> {detallesAplicacion.aplicante?.correo}</p>
                <p><strong>Teléfono:</strong> {detallesAplicacion.aplicante?.telefono}</p>
                <p><strong>CUI:</strong> {detallesAplicacion.aplicante?.cui}</p>
                <p><strong>Dirección:</strong> {detallesAplicacion.aplicante?.direccion}</p>
              </Col>
              <Col md={6}>
                <h6>Información del Puesto</h6>
                <p><strong>Puesto:</strong> {detallesAplicacion.puesto?.nombre}</p>
                <p><strong>Sueldo:</strong> Q{detallesAplicacion.puesto?.sueldo?.toLocaleString()}</p>
                <p><strong>Fecha de Aplicación:</strong> {detallesAplicacion.fecha_aplicacion ? new Date(detallesAplicacion.fecha_aplicacion).toLocaleDateString() : 'N/A'}</p>
                <p><strong>Estado CV:</strong> <Badge bg={detallesAplicacion.estados?.cv === 'visto' ? 'success' : 'warning'}>{detallesAplicacion.estados?.cv || 'N/A'}</Badge></p>
                <p><strong>Estado Aplicación:</strong> <Badge bg={getEstadoBadge(detallesAplicacion.estados?.aplicacion)}>{detallesAplicacion.estados?.aplicacion || 'N/A'}</Badge></p>
              </Col>
            </Row>
          ) : (
            <Alert variant="warning">No se pudieron cargar los detalles</Alert>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDetallesModal(false)}>
            Cerrar
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default EmpresaDashboard;