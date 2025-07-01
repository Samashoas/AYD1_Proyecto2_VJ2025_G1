import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Container, Row, Col, Card, Form, Button, Alert, Spinner, Badge, 
  Tabs, Tab, Table, Modal, InputGroup 
} from 'react-bootstrap';
import { 
  FaSignOutAlt, FaSearch, FaMapMarkerAlt, FaFilter, FaBuilding, 
  FaMoneyBillWave, FaClock, FaFileUpload, FaCalendarAlt, FaTrash,
  FaUser, FaExclamationTriangle, FaPrint, FaStar, FaFlag, FaExclamationCircle, FaRegStar, FaEye
} from 'react-icons/fa';
import { usuarioApi, empleosUsuarioApi, aplicacionesUsuarioApi } from '../../services/usrApi';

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
  const [filtros, setFiltros] = useState({
    fecha_desde: '',
    fecha_hasta: '',
    jornada_id: '',
    modalidad_id: '',
    area_id: '',
    lugar_trabajo: ''
  });
  const [opcionesFiltros, setOpcionesFiltros] = useState({
    jornadas_laborales: [],
    modalidades_trabajo: [],
    areas_trabajo: []
  });
  const [mostrarFiltros, setMostrarFiltros] = useState(false);
  const [showCalificacionesModal, setShowCalificacionesModal] = useState(false);
  const [calificacionesEmpresa, setCalificacionesEmpresa] = useState(null);
  const [empresaSeleccionadaCalificaciones, setEmpresaSeleccionadaCalificaciones] = useState(null);
  const [categoriasReportes, setCategoriasReportes] = useState([]);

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

  // Estados para calificación y reporte
  const [showCalificarModal, setShowCalificarModal] = useState(false);
  const [showReportarModal, setShowReportarModal] = useState(false);
  const [empresaACalificar, setEmpresaACalificar] = useState(null);
  const [empresaAReportar, setEmpresaAReportar] = useState(null);
  const [calificacion, setCalificacion] = useState(0);
  const [calificacionHover, setCalificacionHover] = useState(0);
  const [comentarioCalificacion, setComentarioCalificacion] = useState('');
  const [categoriaReporte, setCategoriaReporte] = useState('');
  const [descripcionReporte, setDescripcionReporte] = useState('');
  const [enviandoCalificacion, setEnviandoCalificacion] = useState(false);
  const [enviandoReporte, setEnviandoReporte] = useState(false);
  const [categoriasReportesAPI, setCategoriasReportesAPI] = useState([]);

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

  // Categorías de reporte
  const categoriasReporte = {
    'incumplimiento_contrato': 'Incumplimiento de contrato',
    'violacion_derechos': 'Violación de derechos laborales',
    'discriminacion': 'Discriminación (género, edad, etc.)',
    'acoso_laboral': 'Acoso laboral o mobbing',
    'condiciones_inseguras': 'Condiciones de trabajo inseguras',
    'salario_impago': 'Salario no pagado o retrasos',
    'horas_extras_forzadas': 'Horas extras forzadas sin pago',
    'falta_prestaciones': 'Falta de prestaciones legales',
    'despido_injustificado': 'Despido injustificado',
    'engano_oferta': 'Engaño en la oferta laboral',
    'ambiente_toxico': 'Ambiente laboral tóxico',
    'otros': 'Otros motivos'
  };

  // Función para imprimir postulación en PDF
  const handleImprimirPDF = () => {
    if (!trabajoSeleccionado) return;

    const ventanaImpresion = window.open('', '_blank');
    
    const contenidoHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Postulación - ${trabajoSeleccionado.nombre_puesto}</title>
        <meta charset="utf-8">
        <style>
          body {
            font-family: Arial, sans-serif;
            margin: 20px;
            line-height: 1.6;
            color: #333;
          }
          .header {
            text-align: center;
            border-bottom: 2px solid #3498db;
            padding-bottom: 20px;
            margin-bottom: 30px;
          }
          .header h1 {
            color: #3498db;
            margin: 0;
            font-size: 24px;
          }
          .header p {
            margin: 5px 0;
            color: #666;
          }
          .seccion {
            margin-bottom: 25px;
          }
          .seccion h2 {
            color: #2c3e50;
            border-bottom: 1px solid #eee;
            padding-bottom: 5px;
            font-size: 18px;
          }
          .info-item {
            margin-bottom: 10px;
            display: flex;
            align-items: center;
          }
          .info-label {
            font-weight: bold;
            width: 150px;
            color: #2c3e50;
          }
          .info-value {
            flex: 1;
          }
          .descripcion {
            background-color: #f8f9fa;
            padding: 15px;
            border-left: 4px solid #3498db;
            margin: 10px 0;
          }
          .requerimientos ul {
            margin: 10px 0;
            padding-left: 20px;
          }
          .requerimientos li {
            margin-bottom: 5px;
          }
          .badge-urgente {
            background-color: #f39c12;
            color: white;
            padding: 5px 10px;
            border-radius: 15px;
            font-size: 12px;
            font-weight: bold;
            display: inline-block;
            margin-left: 10px;
          }
          .footer {
            margin-top: 40px;
            text-align: center;
            color: #666;
            border-top: 1px solid #eee;
            padding-top: 15px;
            font-size: 12px;
          }
          @media print {
            body {
              margin: 0;
            }
            .no-print {
              display: none;
            }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>${trabajoSeleccionado.nombre_puesto}</h1>
          ${trabajoSeleccionado.urgente ? '<span class="badge-urgente">⚠️ VACANTE URGENTE</span>' : ''}
          <p>Detalles de la postulación laboral</p>
          <p>Fecha de consulta: ${new Date().toLocaleDateString('es-GT')}</p>
        </div>

        <div class="seccion">
          <h2>Información de la Empresa</h2>
          <div class="info-item">
            <span class="info-label">Empresa:</span>
            <span class="info-value">${trabajoSeleccionado.empresa?.nombre || trabajoSeleccionado.empresa}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Ubicación:</span>
            <span class="info-value">${trabajoSeleccionado.empresa?.ubicacion || trabajoSeleccionado.ubicacion}</span>
          </div>
        </div>

        <div class="seccion">
          <h2>Detalles del Puesto</h2>
          <div class="info-item">
            <span class="info-label">Salario:</span>
            <span class="info-value">${formatearSalario(trabajoSeleccionado.oferta?.sueldo_mensual || trabajoSeleccionado.sueldo)}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Tipo de Contrato:</span>
            <span class="info-value">${trabajoSeleccionado.oferta?.tipo_contrato || trabajoSeleccionado.tipo_contrato}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Jornada Laboral:</span>
            <span class="info-value">${trabajoSeleccionado.oferta?.jornada_laboral || trabajoSeleccionado.jornada_laboral}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Modalidad:</span>
            <span class="info-value">${trabajoSeleccionado.oferta?.modalidad_trabajo || trabajoSeleccionado.modalidad_trabajo}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Área de Trabajo:</span>
            <span class="info-value">${trabajoSeleccionado.oferta?.area_trabajo || trabajoSeleccionado.area_trabajo}</span>
          </div>
        </div>

        <div class="seccion">
          <h2>Descripción del Puesto</h2>
          <div class="descripcion">
            ${trabajoSeleccionado.oferta?.descripcion_extendida || trabajoSeleccionado.descripcion || 'No disponible'}
          </div>
        </div>

        ${trabajoSeleccionado.requerimientos_empresa && trabajoSeleccionado.requerimientos_empresa.length > 0 ? `
        <div class="seccion requerimientos">
          <h2>Requerimientos del Puesto</h2>
          <ul>
            ${trabajoSeleccionado.requerimientos_empresa.map(req => `<li>${req.descripcion}</li>`).join('')}
          </ul>
        </div>
        ` : ''}

        <div class="footer">
          <p>Documento generado desde la plataforma de búsqueda de empleos</p>
          <p>Para más información, contacta directamente con la empresa</p>
        </div>
      </body>
      </html>
    `;

    ventanaImpresion.document.write(contenidoHTML);
    ventanaImpresion.document.close();
    
    ventanaImpresion.onload = () => {
      setTimeout(() => {
        ventanaImpresion.print();
        ventanaImpresion.close();
      }, 500);
    };
  };

  // Funciones para calificar empresa
  const handleCalificarEmpresa = (aplicacion) => {
    if (aplicacion.estado !== 'finalista' && aplicacion.estado !== 'Finalizado') {
      alert('Solo puedes calificar empresas cuando tu aplicación esté como "finalista" o "Finalizado"');
      return;
    }
    setEmpresaACalificar(aplicacion);
    setCalificacion(0);
    setCalificacionHover(0);
    setComentarioCalificacion('');
    setShowCalificarModal(true);
  };

  const enviarCalificacion = async () => {
    if (calificacion === 0) {
      alert('Por favor selecciona una calificación');
      return;
    }

    try {
      setEnviandoCalificacion(true);
      await usuarioApi.calificarEmpresa({
        aplicacion_id: empresaACalificar.id,
        calificacion: calificacion,
        comentario: comentarioCalificacion
      });

      alert('Calificación enviada exitosamente');
      setShowCalificarModal(false);
      cargarAplicaciones(); // Recargar aplicaciones
      
      // Limpiar formulario
      setCalificacion(0);
      setComentarioCalificacion('');
      setEmpresaACalificar(null);
      
    } catch (err) {
      alert('Error al enviar calificación: ' + err.message);
    } finally {
      setEnviandoCalificacion(false);
    }
  };

  // Funciones para reportar empresa
  const handleReportarEmpresa = (aplicacion) => {
    if (aplicacion.estado !== 'finalista' && aplicacion.estado !== 'Finalizado') {
      alert('Solo puedes reportar empresas cuando tu aplicación esté como "finalista" o "Finalizado"');
      return;
    }
    setEmpresaAReportar(aplicacion);
    setCategoriaReporte('');
    setDescripcionReporte('');
    setShowReportarModal(true);
  };

  const enviarReporte = async () => {
    if (!categoriaReporte || !descripcionReporte.trim()) {
      alert('Por favor completa todos los campos del reporte');
      return;
    }

    if (descripcionReporte.trim().length < 20) {
      alert('La descripción debe tener al menos 20 caracteres');
      return;
    }

    try {
      setEnviandoReporte(true);
      await usuarioApi.reportarEmpresa({
        aplicacion_id: empresaAReportar.id,
        categoria_reporte_id: parseInt(categoriaReporte),
        descripcion: descripcionReporte
      });

      alert('Reporte enviado exitosamente. Será revisado por nuestro equipo.');
      setShowReportarModal(false);
      cargarAplicaciones(); // Recargar aplicaciones
      
      // Limpiar formulario
      setCategoriaReporte('');
      setDescripcionReporte('');
      setEmpresaAReportar(null);
      
    } catch (err) {
      alert('Error al enviar reporte: ' + err.message);
    } finally {
      setEnviandoReporte(false);
    }
  };

  // Componente de estrellas para calificación
  const StarRating = ({ rating, setRating, hover, setHover, readonly = false }) => {
    return (
      <div className="d-flex">
        {[1, 2, 3, 4, 5].map((star) => (
          <FaStar
            key={star}
            size={30}
            className={`cursor-pointer ${star <= (hover || rating) ? 'text-warning' : 'text-muted'}`}
            onClick={() => !readonly && setRating(star)}
            onMouseEnter={() => !readonly && setHover(star)}
            onMouseLeave={() => !readonly && setHover(0)}
            style={{ cursor: readonly ? 'default' : 'pointer' }}
          />
        ))}
      </div>
    );
  };

  // Filtros combinados y ordenados por urgencia
  const trabajosFiltrados = trabajos
    .filter(trabajo => {
      const coincideBusqueda = busqueda === '' || 
                            trabajo.nombre_puesto.toLowerCase().includes(busqueda.toLowerCase()) ||
                            trabajo.empresa.toLowerCase().includes(busqueda.toLowerCase());
      
      const ubicacionEmpresa = trabajo.ubicacion || trabajo.direccion || '';
      const coincideUbicacion = filtroUbicacion === '' || 
                              ubicacionEmpresa.toLowerCase().includes(filtroUbicacion.toLowerCase());
      
      const coincideArea = filtroArea === '' || filtroArea === 'todas' ||
                          trabajo.area_trabajo === areas.find(a => a.id == filtroArea)?.nombre;
      return coincideBusqueda && coincideUbicacion && coincideArea;
    })
    .sort((a, b) => {
      if (a.urgente && !b.urgente) return -1;
      if (!a.urgente && b.urgente) return 1;
      return new Date(b.fecha_publicacion) - new Date(a.fecha_publicacion);
    });

  // Cargar datos iniciales
  useEffect(() => {
    cargarEmpleos();
    cargarAreas();
    cargarCategoriasReportes();
  }, []);

  // Cargar aplicaciones cuando se selecciona el tab
  useEffect(() => {
    if (activeTab === 'aplicaciones') {
      cargarAplicaciones();
    }
  }, [activeTab]);

  const cargarEmpleos = async (filtrosAplicados = {}) => {
    try {
      setCargando(true);
      const response = await usuarioApi.obtenerEmpleos(filtrosAplicados);
      setTrabajos(response.empleos || []);
    } catch (err) {
      setError(err.message);
      console.error("Error al cargar empleos:", err);
    } finally {
      setCargando(false);
    }
  };

  const cargarOpcionesFiltros = async () => {
    try {
      const response = await usuarioApi.obtenerFiltrosEmpleos();
      setOpcionesFiltros(response);
    } catch (err) {
      console.error("Error al cargar opciones de filtros:", err);
    }
  };

  const cargarCategoriasReportes = async () => {
    try {
      const response = await usuarioApi.obtenerCategoriasReportesEmpresas();
      setCategoriasReportesAPI(response.categorias || []);
    } catch (err) {
      console.error("Error al cargar categorías de reportes:", err);
      setCategoriasReportesAPI([]);
    }
  };
  
  const handleVerCalificacionesEmpresa = async (empresaId, nombreEmpresa) => {
    try {
      const response = await usuarioApi.verCalificacionesEmpresa(empresaId);
      setCalificacionesEmpresa(response);
      setEmpresaSeleccionadaCalificaciones({ id: empresaId, nombre: nombreEmpresa });
      setShowCalificacionesModal(true);
    } catch (err) {
      alert('Error al cargar calificaciones: ' + err.message);
    }
  };

  const renderizarEstrellas = (calificacion, tamaño = 'sm') => {
    const estrellas = [];
    for (let i = 1; i <= 5; i++) {
      if (i <= calificacion) {
        estrellas.push(<FaStar key={i} className={`text-warning me-1 ${tamaño === 'lg' ? 'fs-5' : ''}`} />);
      } else {
        estrellas.push(<FaRegStar key={i} className={`text-muted me-1 ${tamaño === 'lg' ? 'fs-5' : ''}`} />);
      }
    }
    return estrellas;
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
      
      setTrabajoSeleccionado(prev => ({
        ...prev,
        ya_aplico: true
      }));
      
      setTimeout(() => {
        setShowModal(false);
        setAplicacionExitosa(false);
        setArchivoCV(null);
        setTrabajoSeleccionado(null);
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
      cargarAplicaciones();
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
                    placeholder="Ubicación de la empresa..."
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
                <small className="text-muted">Ordenados por urgentes primero y más recientes</small>
              </div>
              
              {/* Listado de trabajos */}
              <Row xs={1} md={2} lg={3} className="g-4">
                {trabajosFiltrados.map((trabajo) => (
                  <Col key={trabajo.id}>
                    <Card className={`h-100 shadow-sm border-0 position-relative hover-effect ${trabajo.urgente ? 'border-warning border-2' : ''}`}>
                      {/* Badge de urgente en la esquina superior derecha */}
                      {trabajo.urgente && (
                        <div className="position-absolute top-0 end-0 m-2">
                          <Badge bg="warning" text="dark" className="px-2 py-1 fw-bold">
                            <FaExclamationTriangle className="me-1" />
                            URGENTE
                          </Badge>
                        </div>
                      )}
                      
                      <Card.Body className="d-flex flex-column">
                        <div className="mb-3" style={{ paddingTop: trabajo.urgente ? '25px' : '0' }}>
                          <h5 className="card-title text-primary fw-bold mb-1">
                            {trabajo.nombre_puesto}
                          </h5>
                          <p className="text-muted mb-1">
                            <FaBuilding className="me-2" />
                            {trabajo.empresa}
                          </p>
                          <p className="text-muted mb-1">
                            <FaMapMarkerAlt className="me-2" />
                            {trabajo.empresa_ubicacion || trabajo.direccion}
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
                        
                        <p className="text-muted small flex-grow-1">
                          {trabajo.descripcion?.substring(0, 100)}...
                        </p>

                        <div className="mt-auto">
                          <small className="text-muted">
                            <FaClock className="me-1" />
                            Publicado {formatFecha(trabajo.fecha_publicacion)}
                          </small>
                        </div>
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
            <p className="text-muted">Aquí puedes ver el estado de todas tus postulaciones y calificar/reportar empresas</p>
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
                        <div className="d-flex gap-1">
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
                          
                          {/* Botón para calificar empresa - Solo para finalista y Finalizado */}
                          {(aplicacion.estado === 'finalista' || aplicacion.estado === 'Finalizado') && (
                            <Button
                              variant="outline-warning"
                              size="sm"
                              onClick={() => handleCalificarEmpresa(aplicacion)}
                              title="Calificar empresa"
                            >
                              <FaStar className="me-1" />
                              Calificar
                            </Button>
                          )}

                          {/* Botón para reportar empresa - Solo para finalista y Finalizado */}
                          {(aplicacion.estado === 'finalista' || aplicacion.estado === 'Finalizado') && (
                            <Button
                              variant="outline-secondary"
                              size="sm"
                              onClick={() => handleReportarEmpresa(aplicacion)}
                              title="Reportar empresa"
                            >
                              <FaFlag className="me-1" />
                              Reportar
                            </Button>
                          )}

                          {/* Botón para ver calificaciones */}
                          <Button
                            variant="outline-info"
                            size="sm"
                            onClick={() => handleVerCalificacionesEmpresa(aplicacion.empresa_id, aplicacion.empresa)}
                            title="Ver calificaciones de la empresa"
                          >
                            <FaEye className="me-1" />
                            Ver Calificaciones
                          </Button>
                        </div>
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
          <Modal.Title className="d-flex justify-content-between align-items-center w-100">
            <span>Detalles del Empleo</span>
            <Button
              variant="outline-secondary"
              size="sm"
              onClick={handleImprimirPDF}
              className="d-flex align-items-center"
              disabled={!trabajoSeleccionado}
            >
              <FaPrint className="me-1" />
              Imprimir PDF
            </Button>
          </Modal.Title>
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
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <h3 className="text-primary">{trabajoSeleccionado.nombre_puesto}</h3>
                    {trabajoSeleccionado.urgente && (
                      <Badge bg="warning" text="dark" className="ms-2">
                        <FaExclamationTriangle className="me-1" /> VACANTE URGENTE
                      </Badge>
                    )}
                  </div>
                  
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

      {/* MODAL: CALIFICAR EMPRESA */}
      <Modal show={showCalificarModal} onHide={() => setShowCalificarModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Calificar Empresa</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {empresaACalificar && (
            <>
              <h5>Califica tu experiencia con:</h5>
              <p><strong>{empresaACalificar.empresa}</strong></p>
              <p className="text-muted">Puesto: {empresaACalificar.puesto}</p>
              
              <Form.Group className="mb-3">
                <Form.Label>Calificación (1-5 estrellas)</Form.Label>
                <div className="d-flex align-items-center">
                  <StarRating 
                    rating={calificacion}
                    setRating={setCalificacion}
                    hover={calificacionHover}
                    setHover={setCalificacionHover}
                  />
                  <span className="ms-3 text-muted">
                    {calificacion > 0 && (
                      <>
                        {calificacion}/5 - 
                        {calificacion === 1 && ' Muy malo'}
                        {calificacion === 2 && ' Malo'}
                        {calificacion === 3 && ' Regular'}
                        {calificacion === 4 && ' Bueno'}
                        {calificacion === 5 && ' Excelente'}
                      </>
                    )}
                  </span>
                </div>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Comentario (opcional)</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  placeholder="Comparte tu experiencia con esta empresa..."
                  value={comentarioCalificacion}
                  onChange={(e) => setComentarioCalificacion(e.target.value)}
                  maxLength={500}
                />
                <Form.Text className="text-muted">
                  {comentarioCalificacion.length}/500 caracteres
                </Form.Text>
              </Form.Group>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowCalificarModal(false)}>
            Cancelar
          </Button>
          <Button 
            variant="warning" 
            onClick={enviarCalificacion}
            disabled={enviandoCalificacion || calificacion === 0}
          >
            {enviandoCalificacion ? (
              <>
                <Spinner size="sm" className="me-2" />
                Enviando...
              </>
            ) : (
              <>
                <FaStar className="me-2" />
                Enviar Calificación
              </>
            )}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* MODAL: REPORTAR EMPRESA */}
      <Modal show={showReportarModal} onHide={() => setShowReportarModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title className="text-danger">
            <FaExclamationCircle className="me-2" />
            Reportar Empresa
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {empresaAReportar && (
            <>
              <Alert variant="warning">
                <small>
                  Los reportes son revisados por nuestro equipo. Por favor, proporciona información veraz y detallada.
                </small>
              </Alert>
              
              <h5>Reportar problema con:</h5>
              <p><strong>{empresaAReportar.empresa}</strong></p>
              <p className="text-muted">Puesto: {empresaAReportar.puesto}</p>
              
              <Form.Group className="mb-3">
                <Form.Label>Categoría del reporte *</Form.Label>
                <Form.Select
                  value={categoriaReporte}
                  onChange={(e) => setCategoriaReporte(e.target.value)}
                  required
                >
                  <option value="">Selecciona una categoría</option>
                  {categoriasReportesAPI.length > 0 ? (
                    // Usar categorías de la API si están disponibles
                    categoriasReportesAPI.map((categoria) => (
                      <option key={categoria.id} value={categoria.id}>
                        {categoria.categoria}
                      </option>
                    ))
                  ) : (
                    // Fallback a categorías estáticas
                    Object.entries(categoriasReporte).map(([key, value]) => (
                      <option key={key} value={key}>{value}</option>
                    ))
                  )}
                </Form.Select>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Descripción del problema *</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={4}
                  placeholder="Describe detalladamente el problema que experimentaste con esta empresa..."
                  value={descripcionReporte}
                  onChange={(e) => setDescripcionReporte(e.target.value)}
                  maxLength={1000}
                  required
                />
                <Form.Text className="text-muted">
                  {descripcionReporte.length}/1000 caracteres. Mínimo 20 caracteres.
                </Form.Text>
              </Form.Group>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowReportarModal(false)}>
            Cancelar
          </Button>
          <Button 
            variant="danger" 
            onClick={enviarReporte}
            disabled={enviandoReporte || !categoriaReporte || descripcionReporte.trim().length < 20}
          >
            {enviandoReporte ? (
              <>
                <Spinner size="sm" className="me-2" />
                Enviando...
              </>
            ) : (
              <>
                <FaFlag className="me-2" />
                Enviar Reporte
              </>
            )}
          </Button>
        </Modal.Footer>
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
        .card {
          position: relative;
        }
        .cursor-pointer {
          cursor: pointer;
        }
      `}</style>
      <Modal show={showCalificacionesModal} onHide={() => setShowCalificacionesModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            Calificaciones de {empresaSeleccionadaCalificaciones?.nombre}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {calificacionesEmpresa ? (
            <>
              <div className="mb-4">
                <div className="text-center p-3 bg-light rounded">
                  <h4>Calificación Promedio</h4>
                  <div className="d-flex justify-content-center align-items-center mb-2">
                    {renderizarEstrellas(Math.round(calificacionesEmpresa.estadisticas.promedio_calificacion), 'lg')}
                    <span className="ms-2 fs-4 fw-bold">
                      {calificacionesEmpresa.estadisticas.promedio_calificacion}/5
                    </span>
                  </div>
                  <p className="text-muted">
                    Basado en {calificacionesEmpresa.estadisticas.total_calificaciones} calificación(es)
                  </p>
                </div>
              </div>
              
              {calificacionesEmpresa.estadisticas.total_calificaciones > 0 && (
                <div className="mb-4">
                  <h6>Distribución de Calificaciones</h6>
                  <div className="small">
                    {[5, 4, 3, 2, 1, 0].map(estrella => {
                      const count = calificacionesEmpresa.estadisticas.distribucion[`${estrella}_estrella${estrella === 1 ? '' : 's'}`];
                      const porcentaje = calificacionesEmpresa.estadisticas.total_calificaciones > 0 
                        ? (count / calificacionesEmpresa.estadisticas.total_calificaciones * 100).toFixed(1) 
                        : 0;
                      return (
                        <div key={estrella} className="d-flex align-items-center mb-1">
                          <span className="me-2">{estrella}</span>
                          {renderizarEstrellas(estrella)}
                          <div className="flex-grow-1 mx-2">
                            <div className="progress" style={{ height: '6px' }}>
                              <div 
                                className="progress-bar bg-warning" 
                                style={{ width: `${porcentaje}%` }}
                              ></div>
                            </div>
                          </div>
                          <span className="text-muted small">{count} ({porcentaje}%)</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
              
              <div>
                <h6>Comentarios de Usuarios</h6>
                {calificacionesEmpresa.calificaciones.length > 0 ? (
                  <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                    {calificacionesEmpresa.calificaciones.map((cal, index) => (
                      <div key={cal.id} className="border-bottom pb-3 mb-3">
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <div>
                            <strong>{cal.nombre_usuario}</strong>
                            <div>{renderizarEstrellas(cal.calificacion)}</div>
                          </div>
                          <small className="text-muted">
                            Puesto: {cal.puesto}
                          </small>
                        </div>
                        {cal.comentario && (
                          <p className="text-muted mb-1">{cal.comentario}</p>
                        )}
                        <small className="text-muted">
                          Fecha de aplicación: {cal.fecha_aplicacion}
                        </small>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted">No hay comentarios disponibles.</p>
                )}
              </div>
            </>
          ) : (
            <div className="text-center py-4">
              <Spinner animation="border" />
              <p className="mt-2">Cargando calificaciones...</p>
            </div>
          )}
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default Usr;