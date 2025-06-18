import React, { useState, useEffect } from 'react';
import { Container, Card, Row, Col, Spinner, Badge, Button, Form, InputGroup, Modal, Alert, Tab, Tabs, Table, Navbar, Nav } from 'react-bootstrap';
import { FaSearch, FaMapMarkerAlt, FaMoneyBillWave, FaClock, FaStar, FaFilter, FaFileUpload, FaEye, FaTrash, FaBuilding, FaGraduationCap, FaLanguage, FaBirthdayCake, FaCalendarAlt, FaSignOutAlt, FaUser } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const Usr = () => {
  const navigate = useNavigate();
  const [trabajos, setTrabajos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [busqueda, setBusqueda] = useState('');
  const [filtroUbicacion, setFiltroUbicacion] = useState('');
  const [filtroArea, setFiltroArea] = useState('');
  const [activeTab, setActiveTab] = useState('buscar');
  
  // Estados para el modal de aplicación
  const [showModal, setShowModal] = useState(false);
  const [trabajoSeleccionado, setTrabajoSeleccionado] = useState(null);
  const [archivoCV, setArchivoCV] = useState(null);
  const [aplicacionExitosa, setAplicacionExitosa] = useState(false);
  
  // Estados para aplicaciones del usuario
  const [misAplicaciones, setMisAplicaciones] = useState([]);
  
  // Estados para confirmación de eliminación
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [aplicacionAEliminar, setAplicacionAEliminar] = useState(null);

  // Áreas disponibles
  const areas = [
    'Todas las áreas',
    'Tecnología e IT',
    'Finanzas',
    'Recursos Humanos',
    'Marketing',
    'Ventas',
    'Administración',
    'Diseño',
    'Ingeniería',
    'Educación',
    'Salud'
  ];

  // Estados de aplicación
  const estadosAplicacion = {
    'postulado': { text: 'Postulado', variant: 'primary' },
    'cv_visto': { text: 'CV Visto', variant: 'info' },
    'finalista': { text: 'Finalista', variant: 'warning' },
    'proceso_finalizado': { text: 'Proceso Finalizado', variant: 'success' }
  };

  // Filtros combinados
  const trabajosFiltrados = trabajos.filter(trabajo => {
    const coincideBusqueda = trabajo.puesto.toLowerCase().includes(busqueda.toLowerCase()) || 
                           trabajo.empresa.toLowerCase().includes(busqueda.toLowerCase());
    const coincideUbicacion = filtroUbicacion === '' || 
                            trabajo.ubicacion.toLowerCase().includes(filtroUbicacion.toLowerCase());
    const coincideArea = filtroArea === '' || filtroArea === 'Todas las áreas' ||
                        trabajo.area === filtroArea;
    return coincideBusqueda && coincideUbicacion && coincideArea;
  });

  useEffect(() => {
    const fetchTrabajos = async () => {
      try {
        setCargando(true);
        
        // Datos de ejemplo mejorados con información completa
        const dataEjemplo = [
          {
            id: 1,
            puesto: "Desarrollador Frontend React",
            empresa: "Tech Solutions Inc.",
            ubicacion: "Remoto",
            ubicacionFisica: "Zona 10, Ciudad de Guatemala",
            area: "Tecnología e IT",
            sueldo: "Q10,000",
            tipoContrato: "Indefinido",
            jornada: "Tiempo completo",
            modalidad: "Remoto",
            fechaPublicacion: "2023-06-15",
            descripcionExtendida: "Buscamos un desarrollador Frontend con experiencia en React para unirse a nuestro equipo dinámico. Trabajarás en proyectos innovadores y tendrás la oportunidad de crecer profesionalmente.",
            educacionMinima: "Licenciatura en Ingeniería en Sistemas o carrera afín",
            experiencia: "2-3 años",
            idiomas: "Español nativo, Inglés intermedio",
            rangoEdad: "25-35 años",
            habilidades: ["React", "JavaScript", "CSS", "Git"],
            destacado: true,
            nuevo: true
          },
          {
            id: 2,
            puesto: "Ingeniero de Software Senior",
            empresa: "Innovatech",
            ubicacion: "Petén (Híbrido)",
            ubicacionFisica: "Centro de Flores, Petén",
            area: "Tecnología e IT",
            sueldo: "Q12,000",
            tipoContrato: "Indefinido",
            jornada: "Tiempo completo",
            modalidad: "Híbrido",
            fechaPublicacion: "2023-06-10",
            descripcionExtendida: "Únete a nuestro equipo como Ingeniero de Software Senior. Liderarás proyectos importantes y mentorizarás a desarrolladores junior.",
            educacionMinima: "Licenciatura en Ingeniería en Sistemas",
            experiencia: "5+ años",
            idiomas: "Español, Inglés avanzado",
            rangoEdad: "28-40 años",
            habilidades: ["Java", "Spring", "SQL", "AWS"],
            destacado: false,
            nuevo: false
          },
          {
            id: 3,
            puesto: "Diseñador UX/UI",
            empresa: "Creative Minds",
            ubicacion: "Ciudad de Guatemala (Presencial)",
            ubicacionFisica: "Zona 9, Ciudad de Guatemala",
            area: "Diseño",
            sueldo: "Q8,000",
            tipoContrato: "Temporal",
            jornada: "Medio tiempo",
            modalidad: "Presencial",
            fechaPublicacion: "2023-06-12",
            descripcionExtendida: "Buscamos un diseñador creativo que pueda crear experiencias de usuario excepcionales y diseños atractivos.",
            educacionMinima: "Licenciatura en Diseño Gráfico o afín",
            experiencia: "1-2 años",
            idiomas: "Español",
            rangoEdad: "22-30 años",
            habilidades: ["Figma", "Adobe XD", "Sketch", "Photoshop"],
            destacado: true,
            nuevo: true
          },
          {
            id: 4,
            puesto: "Analista Financiero",
            empresa: "Banco Continental",
            ubicacion: "Antigua Guatemala",
            ubicacionFisica: "Centro Histórico, Antigua Guatemala",
            area: "Finanzas",
            sueldo: "Q11,000",
            tipoContrato: "Indefinido",
            jornada: "Tiempo completo",
            modalidad: "Presencial",
            fechaPublicacion: "2023-06-05",
            descripcionExtendida: "Oportunidad para trabajar en el área financiera de una institución bancaria reconocida.",
            educacionMinima: "Licenciatura en Administración de Empresas",
            experiencia: "3-5 años",
            idiomas: "Español, Inglés intermedio",
            rangoEdad: "25-35 años",
            habilidades: ["Excel", "SAP", "Power BI", "SQL"],
            destacado: false,
            nuevo: false
          },
          {
            id: 5,
            puesto: "Especialista en Marketing Digital",
            empresa: "Growth Hackers GT",
            ubicacion: "Remoto",
            ubicacionFisica: "Zona 15, Ciudad de Guatemala",
            area: "Marketing",
            sueldo: "Q9,500",
            tipoContrato: "Indefinido",
            jornada: "Tiempo completo",
            modalidad: "Remoto",
            fechaPublicacion: "2023-06-08",
            descripcionExtendida: "Únete a nuestro equipo de marketing digital y ayuda a hacer crecer las marcas de nuestros clientes.",
            educacionMinima: "Licenciatura en Marketing o Comunicación",
            experiencia: "2-4 años",
            idiomas: "Español, Inglés avanzado",
            rangoEdad: "24-32 años",
            habilidades: ["Google Ads", "Facebook Ads", "SEO", "Analytics"],
            destacado: true,
            nuevo: true
          },
          {
            id: 6,
            puesto: "Coordinador de Recursos Humanos",
            empresa: "Servicios Corporativos SA",
            ubicacion: "Quetzaltenango",
            ubicacionFisica: "Centro, Quetzaltenango",
            area: "Recursos Humanos",
            sueldo: "Q10,500",
            tipoContrato: "Indefinido",
            jornada: "Tiempo completo",
            modalidad: "Presencial",
            fechaPublicacion: "2023-05-28",
            descripcionExtendida: "Buscamos un profesional en RRHH para coordinar procesos de selección y desarrollo del talento humano.",
            educacionMinima: "Licenciatura en Recursos Humanos o Psicología",
            experiencia: "3+ años",
            idiomas: "Español",
            rangoEdad: "26-38 años",
            habilidades: ["Reclutamiento", "Evaluación", "Nóminas", "Legal Laboral"],
            destacado: false,
            nuevo: false
          }
        ];
        
        setTrabajos(dataEjemplo);
        setCargando(false);
        
      } catch (err) {
        setError(err.message);
        setCargando(false);
        console.error("Error al cargar trabajos:", err);
      }
    };

    // Cargar aplicaciones simuladas
    const cargarAplicaciones = () => {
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
        {
          id: 2,
          trabajoId: 3,
          puesto: "Diseñador UX/UI",
          empresa: "Creative Minds",
          ubicacion: "Ciudad de Guatemala",
          fechaAplicacion: "2023-06-14",
          estado: "finalista"
        },
        {
          id: 3,
          trabajoId: 5,
          puesto: "Especialista en Marketing Digital",
          empresa: "Growth Hackers GT",
          ubicacion: "Remoto",
          fechaAplicacion: "2023-06-12",
          estado: "postulado"
        }
      ];
      setMisAplicaciones(aplicacionesEjemplo);
    };

    fetchTrabajos();
    cargarAplicaciones();
  }, []);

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
  const handleVerDetalles = (trabajo) => {
    setTrabajoSeleccionado(trabajo);
    setShowModal(true);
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

  // Manejar aplicación a empleo
  const handleAplicar = () => {
    if (!archivoCV) {
      alert('Por favor seleccione su CV en formato PDF');
      return;
    }

    // Simular envío de aplicación
    const nuevaAplicacion = {
      id: Date.now(),
      trabajoId: trabajoSeleccionado.id,
      puesto: trabajoSeleccionado.puesto,
      empresa: trabajoSeleccionado.empresa,
      ubicacion: trabajoSeleccionado.ubicacion,
      fechaAplicacion: new Date().toISOString().split('T')[0],
      estado: 'postulado'
    };

    setMisAplicaciones(prev => [...prev, nuevaAplicacion]);
    setAplicacionExitosa(true);
    
    setTimeout(() => {
      setShowModal(false);
      setAplicacionExitosa(false);
      setArchivoCV(null);
      setTrabajoSeleccionado(null);
    }, 2000);
  };

  // Manejar eliminación de aplicación
  const handleEliminarAplicacion = (aplicacion) => {
    setAplicacionAEliminar(aplicacion);
    setShowConfirmDelete(true);
  };

  const confirmarEliminacion = () => {
    setMisAplicaciones(prev => prev.filter(app => app.id !== aplicacionAEliminar.id));
    setShowConfirmDelete(false);
    setAplicacionAEliminar(null);
  };

  // Manejar cierre de sesión
  const handleCerrarSesion = () => {
    // Aquí puedes agregar lógica adicional como limpiar localStorage, etc.
    navigate('/loginusr');
  };

  // Buscar por área
  const buscarPorArea = () => {
    if (filtroArea && filtroArea !== 'Todas las áreas') {
      // La búsqueda se maneja automáticamente por el filtro
      console.log(`Buscando en área: ${filtroArea}`);
    }
  };

  return (
    <>
      {/* Navbar con botón de cerrar sesión */}
      <Navbar bg="white" expand="lg" className="shadow-sm border-bottom">
        <Container>
          <Navbar.Brand className="fw-bold text-primary">
            Portal de Empleos GT
          </Navbar.Brand>
          <Navbar.Toggle />
          <Navbar.Collapse className="justify-content-end">
            <Nav>
              <Nav.Link className="d-flex align-items-center text-muted">
                <FaUser className="me-2" />
                Usuario
              </Nav.Link>
              <Button 
                variant="outline-danger" 
                size="sm" 
                onClick={handleCerrarSesion}
                className="ms-2"
              >
                <FaSignOutAlt className="me-2" />
                Cerrar Sesión
              </Button>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      <Container className="my-4">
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
              <Col md={3}>
                <InputGroup className="mb-3">
                  <InputGroup.Text>
                    <FaFilter />
                  </InputGroup.Text>
                  <Form.Select
                    value={filtroArea}
                    onChange={(e) => setFiltroArea(e.target.value)}
                  >
                    {areas.map((area, index) => (
                      <option key={index} value={area}>{area}</option>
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
            <Button variant="outline-secondary" onClick={() => setFiltroUbicacion('Remoto')}>
              <FaMapMarkerAlt className="me-2" /> Remoto
            </Button>
            <Button variant="outline-secondary" onClick={() => setFiltroUbicacion('Ciudad de Guatemala')}>
              <FaMapMarkerAlt className="me-2" /> CD Guatemala
            </Button>
            <Button variant="outline-secondary" onClick={() => setFiltroArea('Tecnología e IT')}>
              <FaFilter className="me-2" /> IT
            </Button>
            <Button variant="outline-secondary" onClick={() => setFiltroArea('Finanzas')}>
              <FaFilter className="me-2" /> Finanzas
            </Button>
            <Button variant="outline-secondary" onClick={() => {
              setBusqueda('');
              setFiltroUbicacion('');
              setFiltroArea('');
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
              <Button variant="link" onClick={() => window.location.reload()}>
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
                <small className="text-muted">Ordenar por: <Button variant="link" size="sm">Más recientes</Button></small>
              </div>
              
              {/* Listado de trabajos */}
              <Row xs={1} md={2} lg={3} className="g-4">
                {trabajosFiltrados.map((trabajo) => (
                  <Col key={trabajo.id}>
                    <Card className="h-100 shadow-sm border-0 hover-effect">
                      <Card.Body className="position-relative">
                        {/* Badges destacados */}
                        {trabajo.destacado && (
                          <Badge bg="warning" text="dark" className="position-absolute top-0 start-0 m-2">
                            <FaStar className="me-1" /> Destacado
                          </Badge>
                        )}
                        {trabajo.nuevo && (
                          <Badge bg="success" className="position-absolute top-0 end-0 m-2">
                            Nuevo
                          </Badge>
                        )}
                        
                        <Card.Title className="mt-3">{trabajo.puesto}</Card.Title>
                        <Card.Subtitle className="mb-3 text-primary">
                          {trabajo.empresa}
                        </Card.Subtitle>
                        
                        <div className="d-flex align-items-center mb-2 text-muted">
                          <FaMapMarkerAlt className="me-2" />
                          <small>{trabajo.ubicacion}</small>
                        </div>
                        
                        <div className="d-flex align-items-center mb-2 text-success">
                          <FaMoneyBillWave className="me-2" />
                          <strong>{trabajo.sueldo}</strong>
                        </div>
                        
                        <div className="d-flex align-items-center mb-3 text-muted">
                          <FaClock className="me-2" />
                          <small>{formatFecha(trabajo.fechaPublicacion)}</small>
                        </div>
                        
                        <div className="mb-3">
                          {trabajo.habilidades.map((hab, index) => (
                            <Badge key={index} bg="light" text="dark" className="me-1 mb-1">
                              {hab}
                            </Badge>
                          ))}
                        </div>
                        
                        <Badge bg="light" text="dark" className="d-block mb-3">
                          {trabajo.jornada} • {trabajo.area}
                        </Badge>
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

          {misAplicaciones.length === 0 ? (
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
                        {new Date(aplicacion.fechaAplicacion).toLocaleDateString()}
                      </td>
                      <td>
                        <Badge bg={estadosAplicacion[aplicacion.estado].variant}>
                          {estadosAplicacion[aplicacion.estado].text}
                        </Badge>
                      </td>
                      <td>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => handleEliminarAplicacion(aplicacion)}
                        >
                          <FaTrash className="me-1" />
                          Eliminar
                        </Button>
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
              
              <Row>
                <Col md={8}>
                  <h3>{trabajoSeleccionado.puesto}</h3>
                  <h5 className="text-primary mb-3">{trabajoSeleccionado.empresa}</h5>
                  
                  <Row className="mb-3">
                    <Col sm={6}>
                      <div className="mb-2">
                        <FaMapMarkerAlt className="me-2 text-muted" />
                        <strong>Ubicación:</strong> {trabajoSeleccionado.ubicacionFisica}
                      </div>
                      <div className="mb-2">
                        <FaMoneyBillWave className="me-2 text-muted" />
                        <strong>Sueldo:</strong> {trabajoSeleccionado.sueldo} mensual
                      </div>
                      <div className="mb-2">
                        <FaBuilding className="me-2 text-muted" />
                        <strong>Tipo de contrato:</strong> {trabajoSeleccionado.tipoContrato}
                      </div>
                    </Col>
                    <Col sm={6}>
                      <div className="mb-2">
                        <FaClock className="me-2 text-muted" />
                        <strong>Jornada:</strong> {trabajoSeleccionado.jornada}
                      </div>
                      <div className="mb-2">
                        <strong>Modalidad:</strong> {trabajoSeleccionado.modalidad}
                      </div>
                    </Col>
                  </Row>

                  <h5>Descripción del puesto</h5>
                  <p>{trabajoSeleccionado.descripcionExtendida}</p>

                  <h5>Requerimientos</h5>
                  <ul>
                    <li><FaGraduationCap className="me-2" /><strong>Educación:</strong> {trabajoSeleccionado.educacionMinima}</li>
                    <li><strong>Experiencia:</strong> {trabajoSeleccionado.experiencia}</li>
                    <li><FaLanguage className="me-2" /><strong>Idiomas:</strong> {trabajoSeleccionado.idiomas}</li>
                    <li><FaBirthdayCake className="me-2" /><strong>Edad:</strong> {trabajoSeleccionado.rangoEdad}</li>
                  </ul>

                  <h5>Habilidades requeridas</h5>
                  <div className="mb-3">
                    {trabajoSeleccionado.habilidades.map((hab, index) => (
                      <Badge key={index} bg="primary" className="me-1 mb-1">
                        {hab}
                      </Badge>
                    ))}
                  </div>
                </Col>
                
                <Col md={4}>
                  <Card className="bg-light">
                    <Card.Body>
                      <h5>Aplicar a este empleo</h5>
                      <p className="small text-muted">Sube tu CV en formato PDF para aplicar</p>
                      
                      <Form.Group className="mb-3">
                        <Form.Label>Seleccionar CV (PDF)</Form.Label>
                        <Form.Control
                          type="file"
                          accept=".pdf"
                          onChange={handleArchivoChange}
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
                        disabled={aplicacionExitosa}
                      >
                        {aplicacionExitosa ? 'Aplicación Enviada ✓' : 'Enviar Aplicación'}
                      </Button>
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
          <Modal.Title>Confirmar Eliminación</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {aplicacionAEliminar && (
            <>
              <p>¿Estás seguro de que deseas eliminar tu candidatura para el puesto de:</p>
              <p><strong>{aplicacionAEliminar.puesto}</strong> en <strong>{aplicacionAEliminar.empresa}</strong>?</p>
              <Alert variant="warning">
                <small>Esta acción no se puede deshacer.</small>
              </Alert>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowConfirmDelete(false)}>
            Cancelar
          </Button>
          <Button variant="danger" onClick={confirmarEliminacion}>
            Sí, eliminar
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
    </>
  );
};

export default Usr;