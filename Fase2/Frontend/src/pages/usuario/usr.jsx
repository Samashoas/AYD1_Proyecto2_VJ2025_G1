import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Container, Row, Col, Card, Form, Button, Alert, Spinner, Badge, 
  Tabs, Tab, Table, Modal, InputGroup 
} from 'react-bootstrap';
import { 
  FaSignOutAlt, FaSearch, FaMapMarkerAlt, FaFilter, FaBuilding, 
  FaMoneyBillWave, FaClock, FaFileUpload, FaCalendarAlt, FaTrash,
  FaUser 
} from 'react-icons/fa';
import { usuarioApi, empleosUsuarioApi, aplicacionesUsuarioApi } from '../../services/usrApi';


// tenemos que realizar lo de editar perfil, que aparezca un boton que diga perfil y que pueda editar su perfil

const Usr = () => {
  const navigate = useNavigate();
  const [trabajos, setTrabajos] = useState([]);
  const [areas, setAreas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [busqueda, setBusqueda] = useState('');
  const [filtroUbicacion, setFiltroUbicacion] = useState('');
  const [filtroArea, setFiltroArea] = useState('');
  const [activeTab, setActiveTab] = useState('buscar');
  const [aplicacionesExistentes, setAplicacionesExistentes] = useState(new Set());

  // Estados para el modal de aplicación
  const [showModal, setShowModal] = useState(false);
  const [trabajoSeleccionado, setTrabajoSeleccionado] = useState(null);
  const [archivoCV, setArchivoCV] = useState(null);
  const [aplicacionExitosa, setAplicacionExitosa] = useState(false);
  const [enviandoAplicacion, setEnviandoAplicacion] = useState(false);
  
  // Estados para aplicaciones del usuario
  const [misAplicaciones, setMisAplicaciones] = useState([]);
  const [cargandoAplicaciones, setCargandoAplicaciones] = useState(false);
  
  // Estados para confirmación de eliminación
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [aplicacionAEliminar, setAplicacionAEliminar] = useState(null);

  // Función para cerrar sesión
  const handleLogout = () => {
    localStorage.removeItem('usuario_token');
    localStorage.removeItem('usuario_data');
    navigate('/loginusr');
  };

  // Estados de aplicación
  const estadosAplicacion = {
    'postulado': { text: 'Postulado', variant: 'primary' },
    'cv_visto': { text: 'CV Visto', variant: 'info' },
    'finalista': { text: 'Finalista', variant: 'warning' },
    'proceso_finalizado': { text: 'Proceso Finalizado', variant: 'success' },
    'cancelado': { text: 'Cancelado', variant: 'secondary' }
  };

  // Filtros combinados
  const trabajosFiltrados = trabajos.filter(trabajo => {
  const coincideBusqueda = busqueda === '' || 
                          trabajo.nombre_puesto.toLowerCase().includes(busqueda.toLowerCase()) ||
                          trabajo.empresa.toLowerCase().includes(busqueda.toLowerCase());
  const coincideUbicacion = filtroUbicacion === '' || 
                          trabajo.ubicacion?.toLowerCase().includes(filtroUbicacion.toLowerCase());
  const coincideArea = filtroArea === '' || filtroArea === 'todas' ||
                      trabajo.area_trabajo === areas.find(a => a.id == filtroArea)?.nombre;
  return coincideBusqueda && coincideUbicacion && coincideArea;
});

  // Cargar datos iniciales
  useEffect(() => {
    cargarEmpleos();
    cargarAreas();
  }, []);

  // Cargar aplicaciones cuando se selecciona el tab
  useEffect(() => {
    if (activeTab === 'aplicaciones') {
      cargarAplicaciones();
    }
  }, [activeTab]);

  const cargarEmpleos = async () => {
    try {
      setCargando(true);
      const response = await usuarioApi.obtenerEmpleos();
      setTrabajos(response.empleos || []);
    } catch (err) {
      setError(err.message);
      console.error("Error al cargar empleos:", err);
    } finally {
      setCargando(false);
    }
  };

  const cargarAreas = async () => {
    try {
      const response = await usuarioApi.obtenerAreas();
      setAreas(response.areas || []);
    } catch (err) {
      console.error("Error al cargar áreas:", err);
    }
  };

  const cargarAplicaciones = async () => {
    try {
      setCargandoAplicaciones(true);
      const response = await usuarioApi.obtenerMisAplicaciones();
      setMisAplicaciones(response.aplicaciones || []);
    } catch (err) {
      console.error("Error al cargar aplicaciones:", err);
    } finally {
      setCargandoAplicaciones(false);
    }
  };

  // Formatear fecha
  const formatFecha = (fecha) => {
    const ahora = new Date();
    const fechaPub = new Date(fecha);
    const diffDias = Math.floor((ahora - fechaPub) / (1000 * 60 * 60 * 24));
    
    if (diffDias === 0) return "Hoy";
    if (diffDias === 1) return "Ayer";
    if (diffDias < 7) return `Hace ${diffDias} días`;
    if (diffDias < 30) return `Hace ${Math.floor(diffDias/7)} semanas`;
    return `Hace ${Math.floor(diffDias/30)} meses`;
  };

  // Manejar clic en "Ver detalles y postularse"
  const handleVerDetalles = async (trabajo) => {
  try {
    console.log('Verificando aplicación para empleo ID:', trabajo.id);
    
    // Verificar si ya aplicó a este empleo específico
    const response = await empleosUsuarioApi.verificarAplicacionExistente(trabajo.id);
    console.log('Respuesta verificación:', response);
    
    const detalleResponse = await empleosUsuarioApi.obtenerDetalleEmpleo(trabajo.id);
    console.log('Detalles del empleo:', detalleResponse);
    
    setTrabajoSeleccionado({
      ...detalleResponse.empleo,
      ya_aplico: response.ya_aplico
    });
    setShowModal(true);
  } catch (err) {
    console.error('Error al cargar detalles del empleo:', err);
    alert('Error al cargar detalles del empleo: ' + err.message);
  }
};

  // Manejar cambio de archivo CV
  const handleArchivoChange = (e) => {
    const archivo = e.target.files[0];
    if (archivo && archivo.type === 'application/pdf') {
      setArchivoCV(archivo);
    } else {
      alert('Por favor seleccione un archivo PDF válido');
      e.target.value = '';
    }
  };

  const handleAplicar = async () => {
  if (!archivoCV) {
    alert('Por favor seleccione su CV en formato PDF');
    return;
  }

  // Verificar nuevamente si ya aplicó a este empleo específico
  try {
    const verificacion = await empleosUsuarioApi.verificarAplicacionExistente(trabajoSeleccionado.id);
    if (verificacion.ya_aplico) {
      alert('Ya has aplicado a este empleo específico');
      return;
    }
  } catch (err) {
    console.error('Error verificando aplicación:', err);
  }

  try {
    setEnviandoAplicacion(true);
    
    console.log('Convirtiendo PDF a base64...');
    const pdfResponse = await empleosUsuarioApi.convertirPdfABase64(archivoCV);
    console.log('PDF convertido exitosamente');
    
    console.log('Enviando aplicación al empleo ID:', trabajoSeleccionado.id);
    await empleosUsuarioApi.aplicarEmpleo(trabajoSeleccionado.id, pdfResponse.base64_content);
    console.log('Aplicación enviada exitosamente');
    
    setAplicacionExitosa(true);
    
    // Actualizar el estado del trabajo seleccionado
    setTrabajoSeleccionado(prev => ({
      ...prev,
      ya_aplico: true
    }));
    
    setTimeout(() => {
      setShowModal(false);
      setAplicacionExitosa(false);
      setArchivoCV(null);
      setTrabajoSeleccionado(null);
      // Recargar aplicaciones si estamos en ese tab
      if (activeTab === 'aplicaciones') {
        cargarAplicaciones();
      }
    }, 2000);
    
  } catch (err) {
    console.error('Error detallado:', err);
    alert('Error al enviar aplicación: ' + err.message);
  } finally {
    setEnviandoAplicacion(false);
  }
};

  // Manejar eliminación de aplicación
  const handleEliminarAplicacion = (aplicacion) => {
    setAplicacionAEliminar(aplicacion);
    setShowConfirmDelete(true);
  };

  const confirmarEliminacion = async () => {
    try {
      await usuarioApi.cancelarAplicacion(aplicacionAEliminar.id);
      setShowConfirmDelete(false);
      setAplicacionAEliminar(null);
      cargarAplicaciones(); // Recargar la lista
    } catch (err) {
      alert('Error al cancelar aplicación: ' + err.message);
    }
  };

  // Buscar por área
  const buscarPorArea = async () => {
    if (filtroArea && filtroArea !== 'todas') {
      try {
        setCargando(true);
        const response = await usuarioApi.buscarPorArea(filtroArea);
        setTrabajos(response.empleos || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setCargando(false);
      }
    } else {
      cargarEmpleos();
    }
  };

  // Formatear salario
  const formatearSalario = (sueldo) => {
    return new Intl.NumberFormat('es-GT', {
      style: 'currency',
      currency: 'GTQ'
    }).format(sueldo);
  };

  const verificarAplicacionExistente = async (empleoId) => {
    try {
      const response = await usuarioApi.verificarAplicacionExistente(empleoId);
      return response.ya_aplico;
    } catch (err) {
      console.error('Error verificando aplicación:', err);
      return false;
    }
  };  

  return (
    <Container className="my-4">
      
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="m-0">Panel de Usuario</h1>
        <div className="d-flex gap-2">
          <Button 
            as={Link}
            to="/usuario/perfil"
            variant="outline-primary" 
            size="sm"
            className="d-flex align-items-center"
          >
            <FaUser className="me-1" /> Ver Perfil
          </Button>
          <Button 
            variant="outline-danger" 
            size="sm"
            onClick={handleLogout}
            className="d-flex align-items-center"
          >
            <FaSignOutAlt className="me-1" /> Cerrar Sesión
          </Button>
        </div>
      </div>

      <Tabs activeKey={activeTab} onSelect={(k) => setActiveTab(k)} className="mb-4">
        {/* TAB: BUSCAR EMPLEOS */}
        <Tab eventKey="buscar" title="Buscar Empleos">
          {/* Encabezado con buscador */}
          <div className="text-center mb-5">
            <h1 className="fw-bold mb-3">Encuentra tu próximo empleo en Guatemala</h1>
            <p className="lead text-muted">Explora las mejores oportunidades laborales del país</p>
            
            <Row className="justify-content-center mt-4">
              <Col md={6}>
                <InputGroup className="mb-3">
                  <InputGroup.Text>
                    <FaSearch />
                  </InputGroup.Text>
                  <Form.Control
                    type="text"
                    placeholder="Buscar por puesto o empresa..."
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                  />
                </InputGroup>
              </Col>
              <Col md={3}>
                <InputGroup className="mb-3">
                  <InputGroup.Text>
                    <FaMapMarkerAlt />
                  </InputGroup.Text>
                  <Form.Control
                    type="text"
                    placeholder="Ubicación..."
                    value={filtroUbicacion}
                    onChange={(e) => setFiltroUbicacion(e.target.value)}
                  />
                </InputGroup>
              </Col>
              <Col md={4}>
                <InputGroup>
                  <Form.Select 
                    value={filtroArea} 
                    onChange={(e) => setFiltroArea(e.target.value)}
                  >
                    <option value="">Todas las áreas</option>
                    {areas.map(area => (
                      <option key={area.id} value={area.id}>
                        {area.nombre}
                      </option>
                    ))}
                  </Form.Select>
                  <Button variant="outline-primary" onClick={buscarPorArea}>
                    Buscar
                  </Button>
                </InputGroup>
              </Col>
            </Row>
          </div>
          
          {/* Filtros rápidos */}
          <div className="mb-4 d-flex flex-wrap gap-2">
            
            <Button variant="outline-secondary" onClick={() => {
              setBusqueda('');
              setFiltroUbicacion('');
              setFiltroArea('');
              cargarEmpleos();
            }}>
              <FaFilter className="me-2" /> Limpiar filtros
            </Button>
          </div>
          
          {/* Mensaje de carga */}
          {cargando && (
            <div className="text-center py-5">
              <Spinner animation="border" variant="primary" role="status">
                <span className="visually-hidden">Cargando...</span>
              </Spinner>
              <p className="mt-3">Buscando las mejores ofertas para ti...</p>
            </div>
          )}
          
          {/* Mensaje de error */}
          {error && (
            <div className="alert alert-danger text-center">
              <strong>Error al cargar las ofertas:</strong> {error}
              <Button variant="link" onClick={() => cargarEmpleos()}>
                Intentar nuevamente
              </Button>
            </div>
          )}
          
          {/* Resultados de búsqueda */}
          {!cargando && (
            <>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="m-0">
                  {trabajosFiltrados.length} {trabajosFiltrados.length === 1 ? 'oferta' : 'ofertas'} encontradas
                </h5>
                <small className="text-muted">Ordenados por más recientes</small>
              </div>
              
              {/* Listado de trabajos */}
              <Row xs={1} md={2} lg={3} className="g-4">
                {trabajosFiltrados.map((trabajo) => (
                  <Col key={trabajo.id}>
                    <Card className="h-100 shadow-sm border-0">
                      <Card.Body className="d-flex flex-column">
                        <div className="mb-3">
                          <h5 className="card-title text-primary fw-bold mb-1">
                            {trabajo.nombre_puesto}
                          </h5>
                          <p className="text-muted mb-1">
                            <FaBuilding className="me-2" />
                            {trabajo.empresa}
                          </p>
                          <p className="text-muted mb-1">
                            <FaMapMarkerAlt className="me-2" />
                            {trabajo.ubicacion}
                          </p>
                          <p className="text-success fw-bold mb-2">
                            <FaMoneyBillWave className="me-2" />
                            {formatearSalario(trabajo.sueldo)}
                          </p>
                        </div>
                        
                        <div className="mb-3">
                          <Badge bg="primary" className="me-1 mb-1">
                            {trabajo.area_trabajo}
                          </Badge>
                          <Badge bg="info" className="me-1 mb-1">
                            {trabajo.jornada_laboral}
                          </Badge>
                          <Badge bg="secondary" className="me-1 mb-1">
                            {trabajo.modalidad_trabajo}
                          </Badge>
                        </div>
                        
                        <p className="text-muted small">
                          {trabajo.descripcion?.substring(0, 100)}...
                        </p>
                      </Card.Body>
                      <Card.Footer className="bg-white border-0">
                        <Button 
                          variant="primary" 
                          className="w-100"
                          onClick={() => handleVerDetalles(trabajo)}
                        >
                          Ver detalles y postularse
                        </Button>
                      </Card.Footer>
                    </Card>
                  </Col>
                ))}
              </Row>
            </>
          )}
          
          {/* Mensaje cuando no hay trabajos */}
          {!cargando && trabajosFiltrados.length === 0 && (
            <div className="text-center py-5">
              <img 
                src="https://cdn-icons-png.flaticon.com/512/4076/4076478.png" 
                alt="No hay resultados" 
                style={{ width: '120px', opacity: 0.7 }}
                className="mb-4"
              />
              <h4>No encontramos ofertas con esos criterios</h4>
              <p className="text-muted">Intenta con otros términos de búsqueda o elimina los filtros</p>
              <Button 
                variant="outline-primary" 
                onClick={() => {
                  setBusqueda('');
                  setFiltroUbicacion('');
                  setFiltroArea('');
                  cargarEmpleos();
                }}
              >
                Mostrar todas las ofertas
              </Button>
            </div>
          )}
        </Tab>

        {/* TAB: MIS APLICACIONES */}
        <Tab eventKey="aplicaciones" title={`Mis Aplicaciones (${misAplicaciones.length})`}>
          <div className="mb-4">
            <h2>Mis Aplicaciones</h2>
            <p className="text-muted">Aquí puedes ver el estado de todas tus postulaciones</p>
          </div>

          {cargandoAplicaciones ? (
            <div className="text-center py-5">
              <Spinner animation="border" variant="primary" />
              <p className="mt-3">Cargando aplicaciones...</p>
            </div>
          ) : misAplicaciones.length === 0 ? (
            <div className="text-center py-5">
              <FaFileUpload size={60} className="text-muted mb-3" />
              <h4>No tienes aplicaciones todavía</h4>
              <p className="text-muted">Cuando apliques a ofertas de empleo aparecerán aquí</p>
              <Button variant="primary" onClick={() => setActiveTab('buscar')}>
                Buscar empleos
              </Button>
            </div>
          ) : (
            <div className="table-responsive">
              <Table hover>
                <thead>
                  <tr>
                    <th>Puesto</th>
                    <th>Empresa</th>
                    <th>Ubicación</th>
                    <th>Fecha Aplicación</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {misAplicaciones.map((aplicacion) => (
                    <tr key={aplicacion.id}>
                      <td className="fw-bold">{aplicacion.puesto}</td>
                      <td>{aplicacion.empresa}</td>
                      <td>
                        <FaMapMarkerAlt className="me-1" />
                        {aplicacion.ubicacion}
                      </td>
                      <td>
                        <FaCalendarAlt className="me-1" />
                        {new Date(aplicacion.fecha_aplicacion).toLocaleDateString()}
                      </td>
                      <td>
                        <Badge bg={estadosAplicacion[aplicacion.estado]?.variant || 'secondary'}>
                          {estadosAplicacion[aplicacion.estado]?.text || aplicacion.estado}
                        </Badge>
                      </td>
                      <td>
                        {aplicacion.estado !== 'cancelado' && (
                          <Button
                            variant="outline-danger"
                            size="sm"
                            onClick={() => handleEliminarAplicacion(aplicacion)}
                          >
                            <FaTrash className="me-1" />
                            Cancelar
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
        </Tab>
      </Tabs>

      {/* MODAL: VER DETALLES Y APLICAR */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Detalles del Empleo</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {trabajoSeleccionado && (
            <>
              {aplicacionExitosa && (
                <Alert variant="success">
                  <strong>¡Aplicación enviada exitosamente!</strong> Tu CV ha sido enviado a la empresa.
                </Alert>
              )}

              {trabajoSeleccionado.ya_aplico && !aplicacionExitosa && (
                <Alert variant="info">
                  <strong>Ya aplicaste a este empleo</strong> Puedes ver el estado en la sección "Mis Aplicaciones"
                </Alert>
              )}
              
              <Row>
                <Col md={8}>
                  <h3 className="text-primary">{trabajoSeleccionado.nombre_puesto}</h3>
                  <div className="mb-3">
                    <div className="mb-2">
                      <FaBuilding className="me-2 text-muted" />
                      <strong>Empresa:</strong> {trabajoSeleccionado.empresa?.nombre || trabajoSeleccionado.empresa}
                    </div>
                    <div className="mb-2">
                      <FaMapMarkerAlt className="me-2 text-muted" />
                      <strong>Ubicación:</strong> {trabajoSeleccionado.empresa?.ubicacion || trabajoSeleccionado.ubicacion}
                    </div>
                    <div className="mb-2">
                      <FaMoneyBillWave className="me-2 text-muted" />
                      <strong>Sueldo:</strong> {formatearSalario(trabajoSeleccionado.oferta?.sueldo_mensual || trabajoSeleccionado.sueldo)}
                    </div>
                    <div className="mb-2">
                      <FaClock className="me-2 text-muted" />
                      <strong>Tipo de Contrato:</strong> {trabajoSeleccionado.oferta?.tipo_contrato || trabajoSeleccionado.tipo_contrato}
                    </div>
                    <div className="mb-2">
                      <FaClock className="me-2 text-muted" />
                      <strong>Jornada:</strong> {trabajoSeleccionado.oferta?.jornada_laboral || trabajoSeleccionado.jornada_laboral}
                    </div>
                    <div className="mb-2">
                      <strong>Modalidad:</strong> {trabajoSeleccionado.oferta?.modalidad_trabajo || trabajoSeleccionado.modalidad_trabajo}
                    </div>
                    <div className="mb-2">
                      <strong>Área:</strong> {trabajoSeleccionado.oferta?.area_trabajo || trabajoSeleccionado.area_trabajo}
                    </div>
                  </div>

                  <h5>Descripción del puesto</h5>
                  <p>{trabajoSeleccionado.oferta?.descripcion_extendida || trabajoSeleccionado.descripcion}</p>

                  {trabajoSeleccionado.requerimientos_empresa && trabajoSeleccionado.requerimientos_empresa.length > 0 && (
                    <>
                      <h5>Requerimientos</h5>
                      <ul>
                        {trabajoSeleccionado.requerimientos_empresa.map((req, index) => (
                          <li key={index}>{req.descripcion}</li>
                        ))}
                      </ul>
                    </>
                  )}
                </Col>
                
                <Col md={4}>
                  <Card className="bg-light">
                    <Card.Body>
                      <h5>
                        {trabajoSeleccionado.ya_aplico ? 'Ya aplicaste' : 'Aplicar a este empleo'}
                      </h5>
                      
                      {trabajoSeleccionado.ya_aplico ? (
                        <div className="text-center">
                          <div className="mb-3">
                            <Badge bg="success" className="p-2">
                              <FaFileUpload className="me-2" />
                              Aplicación enviada
                            </Badge>
                          </div>
                          <p className="text-muted">
                            Tu candidatura ha sido enviada. Puedes ver el estado en "Mis Aplicaciones"
                          </p>
                          <Button
                            variant="outline-primary"
                            onClick={() => {
                              setShowModal(false);
                              setActiveTab('aplicaciones');
                            }}
                          >
                            Ver mis aplicaciones
                          </Button>
                        </div>
                      ) : (
                        <>
                          <p className="small text-muted">Sube tu CV en formato PDF para aplicar</p>
                          
                          <Form.Group className="mb-3">
                            <Form.Label>Seleccionar CV (PDF)</Form.Label>
                            <Form.Control
                              type="file"
                              accept=".pdf"
                              onChange={handleArchivoChange}
                              disabled={enviandoAplicacion || aplicacionExitosa}
                            />
                            {archivoCV && (
                              <small className="text-success">
                                <FaFileUpload className="me-1" />
                                {archivoCV.name}
                              </small>
                            )}
                          </Form.Group>
                          
                          <Button 
                            variant="primary" 
                            className="w-100"
                            onClick={handleAplicar}
                            disabled={aplicacionExitosa || enviandoAplicacion || !archivoCV}
                          >
                            {enviandoAplicacion ? (
                              <>
                                <Spinner size="sm" className="me-2" />
                                Enviando...
                              </>
                            ) : aplicacionExitosa ? (
                              'Aplicación Enviada ✓'
                            ) : (
                              <>
                                <FaFileUpload className="me-2" />
                                Enviar Aplicación
                              </>
                            )}
                          </Button>
                        </>
                      )}
                    </Card.Body>
                  </Card>
                </Col>
              </Row>
            </>
          )}
        </Modal.Body>
      </Modal>

      {/* MODAL: CONFIRMAR ELIMINACIÓN */}
      <Modal show={showConfirmDelete} onHide={() => setShowConfirmDelete(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirmar Cancelación</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {aplicacionAEliminar && (
            <>
              <p>¿Estás seguro de que deseas cancelar tu candidatura para el puesto de:</p>
              <p><strong>{aplicacionAEliminar.puesto}</strong> en <strong>{aplicacionAEliminar.empresa}</strong>?</p>
              <Alert variant="warning">
                <small>Esta acción marcará tu aplicación como cancelada.</small>
              </Alert>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowConfirmDelete(false)}>
            No, mantener
          </Button>
          <Button variant="danger" onClick={confirmarEliminacion}>
            Sí, cancelar aplicación
          </Button>
        </Modal.Footer>
      </Modal>

      {/* CSS personalizado */}
      <style>{`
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
      `}</style>
    </Container>
  );
};

export default Usr;