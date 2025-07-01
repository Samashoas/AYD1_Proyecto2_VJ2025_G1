import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Button, Table, Badge, Tabs, Tab, Spinner, Alert, Form, InputGroup, Modal } from 'react-bootstrap';
import { FaSignOutAlt, FaPlus, FaEye, FaDownload, FaSearch, FaFilter, FaStar, FaCheck, FaTimes, FaEdit, FaExclamationTriangle, FaTimesCircle, FaCalendarAlt } from 'react-icons/fa';
import { empleosEmpresaApi, aplicacionesEmpresaApi } from '../../services/empresaApi';
import CVViewer from './CVViewer';

// Catálogos estáticos basados en PublicarPuesto.jsx
const CATALOGOS_ESTATICOS = {
  tipos_contrato: [
    { id: 1, contrato: 'indefinido' },
    { id: 2, contrato: 'temporal' }
  ],
  jornadas_laborales: [
    { id: 1, jornada: 'tiempo completo' },
    { id: 2, jornada: 'medio tiempo' }
  ],
  modalidades_trabajo: [
    { id: 1, modalidad: 'presencial' },
    { id: 2, modalidad: 'remoto' },
    { id: 3, modalidad: 'hibrido' }
  ],
  areas_trabajo: [
    { id: 1, area_trabajo: 'IT' },
    { id: 2, area_trabajo: 'FINANZAS' },
    { id: 3, area_trabajo: 'RECURSOS HUMANOS' },
    { id: 4, area_trabajo: 'VENTAS' },
    { id: 5, area_trabajo: 'MARKETING' },
    { id: 6, area_trabajo: 'OPERACIONES' },
    { id: 7, area_trabajo: 'LOGÍSTICA' },
    { id: 8, area_trabajo: 'ATENCIÓN AL CLIENTE' },
    { id: 9, area_trabajo: 'DESARROLLO DE SOFTWARE' },
    { id: 10, area_trabajo: 'ADMINISTRACIÓN' },
    { id: 11, area_trabajo: 'COMPRAS' },
    { id: 12, area_trabajo: 'SISTEMAS' },
    { id: 13, area_trabajo: 'LEGAL' }
  ],
  requerimientos: [
    // Educación
    { id: 1, requerimiento: 'Primaria', categoria: 'Educación' },
    { id: 2, requerimiento: 'Secundaria', categoria: 'Educación' },
    { id: 3, requerimiento: 'Bachillerato', categoria: 'Educación' },
    { id: 4, requerimiento: 'Universitario', categoria: 'Educación' },
    // Experiencia
    { id: 5, requerimiento: '0 años de experiencia', categoria: 'Experiencia' },
    { id: 6, requerimiento: '2 años de experiencia', categoria: 'Experiencia' },
    { id: 7, requerimiento: '5 años de experiencia', categoria: 'Experiencia' },
    { id: 8, requerimiento: '10 años de experiencia', categoria: 'Experiencia' },
    // Idiomas
    { id: 9, requerimiento: 'Español', categoria: 'Idiomas' },
    { id: 10, requerimiento: 'Inglés', categoria: 'Idiomas' },
    { id: 11, requerimiento: 'Español e Inglés', categoria: 'Idiomas' },
    // Edad
    { id: 12, requerimiento: '18-20', categoria: 'Edad' },
    { id: 13, requerimiento: '21-30', categoria: 'Edad' },
    { id: 14, requerimiento: '31-40', categoria: 'Edad' },
    { id: 15, requerimiento: '41-50', categoria: 'Edad' }
  ]
};

const EmpresaDashboard = () => {
  const navigate = useNavigate();
  
  // Estados existentes
  const [activeTab, setActiveTab] = useState('aplicaciones');
  const [aplicaciones, setAplicaciones] = useState([]);
  const [empleos, setEmpleos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [empresaData, setEmpresaData] = useState(null);
  
  // Estados para filtros de aplicaciones
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  
  // Estados para filtros de empleos
  const [empleoFilters, setEmpleoFilters] = useState({
    fechaDesde: '',
    fechaHasta: '',
    jornada: '',
    modalidad: '',
    area: '',
    estado: ''
  });
  
  // Estados para CV viewer
  const [showCVViewer, setShowCVViewer] = useState(false);
  const [selectedAplicacion, setSelectedAplicacion] = useState(null);
  
  // Estados para detalles de aplicación
  const [showDetallesModal, setShowDetallesModal] = useState(false);
  const [detallesAplicacion, setDetallesAplicacion] = useState(null);
  const [loadingDetalles, setLoadingDetalles] = useState(false);

  // Estados para edición de empleos
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedEmpleo, setSelectedEmpleo] = useState(null);
  const [editForm, setEditForm] = useState({
    nombre_puesto: '',
    sueldo: '',
    descripcion: '',
    id_tipo_contrato: '',
    id_jornada_laboral: '',
    id_modalidad_trabajo: '',
    id_area_trabajo: '',
    requerimientos: [],
    urgente: false
  });
  const [loadingEdit, setLoadingEdit] = useState(false);

  // Estados para reportar usuario
  const [showReportModal, setShowReportModal] = useState(false);
  const [selectedUsuarioReporte, setSelectedUsuarioReporte] = useState(null);
  const [reportForm, setReportForm] = useState({
    motivo: '',
    descripcion: ''
  });
  const [loadingReport, setLoadingReport] = useState(false);

  // Estados para finalizar proceso de empleo
  const [showFinalizarEmpleoModal, setShowFinalizarEmpleoModal] = useState(false);
  const [selectedEmpleoFinalizar, setSelectedEmpleoFinalizar] = useState(null);
  const [loadingFinalizarEmpleo, setLoadingFinalizarEmpleo] = useState(false);

  // Motivos de reporte predefinidos
  const motivosReporte = [
    'Información falsa en CV',
    'Comportamiento inapropiado',
    'No se presenta a entrevistas',
    'Falta de profesionalismo',
    'Solicita información sospechosa',
    'Perfil fraudulento',
    'Otros'
  ];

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
        navigate('/logineps');
        return;
      }

      // Cargar aplicaciones y empleos en paralelo
      const [aplicacionesResponse, empleosResponse] = await Promise.all([
        aplicacionesEmpresaApi.obtenerAplicaciones(token),
        empleosEmpresaApi.obtenerHistorial(token)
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
        navigate('/logineps');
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

  // Función para finalizar proceso individual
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

  // Función para finalizar todo el proceso de empleo
  const handleFinalizarProcesoEmpleo = (empleo) => {
    setSelectedEmpleoFinalizar(empleo);
    setShowFinalizarEmpleoModal(true);
  };

  // Función para confirmar finalización del proceso de empleo
  const handleConfirmarFinalizacionEmpleo = async () => {
    try {
      setLoadingFinalizarEmpleo(true);
      
      const token = localStorage.getItem('empresa_token');
      
      const response = await empleosEmpresaApi.finalizarProcesoCompleto(token, selectedEmpleoFinalizar.id);
      
      // Actualizar estado local del empleo
      setEmpleos(prevEmpleos => 
        prevEmpleos.map(emp => 
          emp.id === selectedEmpleoFinalizar.id 
            ? { ...emp, estado: 'Finalizado', proceso_activo: false }
            : emp
        )
      );

      // Actualizar aplicaciones relacionadas
      setAplicaciones(prevAplicaciones => 
        prevAplicaciones.map(app => 
          app.empleo_id === selectedEmpleoFinalizar.id && app.estado === 'Pendiente'
            ? { ...app, estado: 'Proceso Finalizado' }
            : app
        )
      );
      
      setShowFinalizarEmpleoModal(false);
      setSelectedEmpleoFinalizar(null);
      
      alert(`Proceso finalizado exitosamente. Se han notificado ${response.notificados || 0} aplicantes por correo electrónico.`);
      
    } catch (err) {
      console.error('Error finalizando proceso de empleo:', err);
      alert('Error al finalizar el proceso: ' + err.message);
    } finally {
      setLoadingFinalizarEmpleo(false);
    }
  };

  // Función para reportar usuario
  const handleReportarUsuario = (aplicacion) => {
    setSelectedUsuarioReporte(aplicacion);
    setReportForm({
      motivo: '',
      descripcion: ''
    });
    setShowReportModal(true);
  };

  // Función para manejar cambios en el formulario de reporte
  const handleReportFormChange = (e) => {
    const { name, value } = e.target;
    setReportForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Función para enviar reporte
  const handleEnviarReporte = async () => {
    if (!reportForm.motivo.trim()) {
      alert('Por favor selecciona un motivo para el reporte');
      return;
    }

    if (!reportForm.descripcion.trim()) {
      alert('Por favor proporciona una descripción del problema');
      return;
    }

    try {
      setLoadingReport(true);
      
      const token = localStorage.getItem('empresa_token');
      
      const reporteData = {
        usuario_reportado_id: selectedUsuarioReporte.usuario_id,
        motivo: reportForm.motivo,
        descripcion: reportForm.descripcion,
        aplicacion_id: selectedUsuarioReporte.id // Para referencia
      };

      console.log('Enviando reporte:', reporteData);
      
      // Llamada a la API para reportar usuario
      await aplicacionesEmpresaApi.reportarUsuario(token, reporteData);
      
      setShowReportModal(false);
      setSelectedUsuarioReporte(null);
      alert('Reporte enviado exitosamente. El equipo de administración revisará el caso.');
      
    } catch (err) {
      console.error('Error enviando reporte:', err);
      alert('Error al enviar el reporte: ' + err.message);
    } finally {
      setLoadingReport(false);
    }
  };

  // Función para verificar si se puede editar un empleo
  const puedeEditarEmpleo = (empleo) => {
    console.log('Verificando si puede editar:', empleo.modificado, typeof empleo.modificado);
    return empleo.modificado === 0 || empleo.modificado === '0' || empleo.modificado === null || empleo.modificado === undefined;
  };

  // Función para abrir modal de edición
  const handleEditEmpleo = (empleo) => {
    console.log('Editando empleo:', empleo);
    console.log('Modificado:', empleo.modificado, typeof empleo.modificado);
    
    setSelectedEmpleo(empleo);
    setEditForm({
      nombre_puesto: empleo.nombre_puesto || '',
      sueldo: empleo.sueldo || '',
      descripcion: empleo.descripcion || '',
      id_tipo_contrato: empleo.id_tipo_contrato || '',
      id_jornada_laboral: empleo.id_jornada_laboral || '',
      id_modalidad_trabajo: empleo.id_modalidad_trabajo || '',
      id_area_trabajo: empleo.id_area_trabajo || '',
      requerimientos: empleo.requerimientos || [],
      urgente: empleo.urgente || false
    });
    setShowEditModal(true);
  };

  // Función para manejar cambios en el formulario de edición
  const handleEditFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (type === 'checkbox') {
      setEditForm(prev => ({
        ...prev,
        [name]: checked
      }));
    } else {
      setEditForm(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  // Función para manejar selección de requerimientos
  const handleRequerimientoToggle = (requerimientoId) => {
    setEditForm(prev => ({
      ...prev,
      requerimientos: prev.requerimientos.includes(requerimientoId)
        ? prev.requerimientos.filter(id => id !== requerimientoId)
        : [...prev.requerimientos, requerimientoId]
    }));
  };

  // Función para guardar cambios del empleo
  const handleSaveEmpleo = async () => {
    try {
      setLoadingEdit(true);
      
      const token = localStorage.getItem('empresa_token');
      
      // Preparar datos para enviar (igual que en PublicarPuesto.jsx)
      const dataToUpdate = {
        id: selectedEmpleo.id,
        nombre_puesto: editForm.nombre_puesto,
        sueldo: parseFloat(editForm.sueldo),
        descripcion: editForm.descripcion,
        id_tipo_contrato: parseInt(editForm.id_tipo_contrato),
        id_jornada_laboral: parseInt(editForm.id_jornada_laboral),
        id_modalidad_trabajo: parseInt(editForm.id_modalidad_trabajo),
        id_area_trabajo: parseInt(editForm.id_area_trabajo),
        requerimientos: editForm.requerimientos,
        urgente: editForm.urgente,
        modificado: 1 // Marcar como modificado
      };

      console.log('Datos a actualizar:', dataToUpdate);
      
      const response = await empleosEmpresaApi.editarEmpleo(token, dataToUpdate);
      
      // Actualizar estado local
      setEmpleos(prevEmpleos => 
        prevEmpleos.map(emp => 
          emp.id === selectedEmpleo.id 
            ? { ...emp, ...editForm, modificado: 1 }
            : emp
        )
      );
      
      setShowEditModal(false);
      setSelectedEmpleo(null);
      alert('Empleo actualizado exitosamente');
      
    } catch (err) {
      console.error('Error actualizando empleo:', err);
      alert('Error al actualizar el empleo: ' + err.message);
    } finally {
      setLoadingEdit(false);
    }
  };

  // Función para manejar cambios en filtros de empleos
  const handleEmpleoFilterChange = (e) => {
    const { name, value } = e.target;
    setEmpleoFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Función para limpiar filtros de empleos
  const handleClearEmpleoFilters = () => {
    setEmpleoFilters({
      fechaDesde: '',
      fechaHasta: '',
      jornada: '',
      modalidad: '',
      area: '',
      estado: ''
    });
  };

  // Función para formatear salario (igual que en PublicarPuesto.jsx)
  const formatearSalario = (valor) => {
    if (!valor) return '';
    return parseFloat(valor).toLocaleString('es-GT', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  // Agrupar requerimientos por categoría
  const requerimientosPorCategoria = CATALOGOS_ESTATICOS.requerimientos.reduce((acc, req) => {
    const categoria = req.categoria;
    if (!acc[categoria]) {
      acc[categoria] = [];
    }
    acc[categoria].push(req);
    return acc;
  }, {});

  // Filtrar aplicaciones
  const aplicacionesFiltradas = aplicaciones.filter(aplicacion => {
    const matchesSearch = aplicacion.nombreCompleto?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         aplicacion.puesto?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === '' || aplicacion.estado === filterStatus;
    return matchesSearch && matchesStatus;
  });

  // Filtrar empleos
  const empleosFiltrados = empleos.filter(empleo => {
    // Filtro por fecha de publicación
    if (empleoFilters.fechaDesde && empleo.fecha_publicacion) {
      const fechaEmpleo = new Date(empleo.fecha_publicacion);
      const fechaDesde = new Date(empleoFilters.fechaDesde);
      if (fechaEmpleo < fechaDesde) return false;
    }
    
    if (empleoFilters.fechaHasta && empleo.fecha_publicacion) {
      const fechaEmpleo = new Date(empleo.fecha_publicacion);
      const fechaHasta = new Date(empleoFilters.fechaHasta);
      if (fechaEmpleo > fechaHasta) return false;
    }

    // Filtro por jornada laboral
    if (empleoFilters.jornada && empleo.id_jornada_laboral !== parseInt(empleoFilters.jornada)) {
      return false;
    }

    // Filtro por modalidad de trabajo
    if (empleoFilters.modalidad && empleo.id_modalidad_trabajo !== parseInt(empleoFilters.modalidad)) {
      return false;
    }

    // Filtro por área de trabajo
    if (empleoFilters.area && empleo.id_area_trabajo !== parseInt(empleoFilters.area)) {
      return false;
    }

    // Filtro por estado
    if (empleoFilters.estado && empleo.estado !== empleoFilters.estado) {
      return false;
    }

    return true;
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
            <div className="d-flex gap-2">
              <Button 
                variant="outline-primary" 
                onClick={() => navigate('/empresa/perfile')}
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
                            <Button
                              variant="outline-danger"
                              size="sm"
                              onClick={() => handleReportarUsuario(aplicacion)}
                              title="Reportar usuario"
                            >
                              <FaExclamationTriangle />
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
                  onClick={() => navigate('/empresa/publicar-puesto')}
                >
                  <FaPlus className="me-2" />
                  Publicar Nuevo Empleo
                </Button>
              </div>
            </Card.Header>
            
            {/* Filtros de Empleos */}
            <Card.Body className="border-bottom">
              <Row className="align-items-end">
                <Col md={2}>
                  <Form.Group>
                    <Form.Label className="small">Fecha Desde</Form.Label>
                    <Form.Control
                      type="date"
                      name="fechaDesde"
                      value={empleoFilters.fechaDesde}
                      onChange={handleEmpleoFilterChange}
                      size="sm"
                    />
                  </Form.Group>
                </Col>
                <Col md={2}>
                  <Form.Group>
                    <Form.Label className="small">Fecha Hasta</Form.Label>
                    <Form.Control
                      type="date"
                      name="fechaHasta"
                      value={empleoFilters.fechaHasta}
                      onChange={handleEmpleoFilterChange}
                      size="sm"
                    />
                  </Form.Group>
                </Col>
                <Col md={2}>
                  <Form.Group>
                    <Form.Label className="small">Jornada</Form.Label>
                    <Form.Select
                      name="jornada"
                      value={empleoFilters.jornada}
                      onChange={handleEmpleoFilterChange}
                      size="sm"
                    >
                      <option value="">Todas</option>
                      {CATALOGOS_ESTATICOS.jornadas_laborales.map(jornada => (
                        <option key={jornada.id} value={jornada.id}>
                          {jornada.jornada.charAt(0).toUpperCase() + jornada.jornada.slice(1)}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={2}>
                  <Form.Group>
                    <Form.Label className="small">Modalidad</Form.Label>
                    <Form.Select
                      name="modalidad"
                      value={empleoFilters.modalidad}
                      onChange={handleEmpleoFilterChange}
                      size="sm"
                    >
                      <option value="">Todas</option>
                      {CATALOGOS_ESTATICOS.modalidades_trabajo.map(modalidad => (
                        <option key={modalidad.id} value={modalidad.id}>
                          {modalidad.modalidad.charAt(0).toUpperCase() + modalidad.modalidad.slice(1)}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={2}>
                  <Form.Group>
                    <Form.Label className="small">Área</Form.Label>
                    <Form.Select
                      name="area"
                      value={empleoFilters.area}
                      onChange={handleEmpleoFilterChange}
                      size="sm"
                    >
                      <option value="">Todas</option>
                      {CATALOGOS_ESTATICOS.areas_trabajo.map(area => (
                        <option key={area.id} value={area.id}>
                          {area.area_trabajo}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={2}>
                  <div className="d-flex gap-2">
                    <Button 
                      variant="outline-secondary" 
                      size="sm"
                      onClick={handleClearEmpleoFilters}
                      title="Limpiar filtros"
                    >
                      <FaFilter />
                    </Button>
                  </div>
                </Col>
              </Row>
              {(Object.values(empleoFilters).some(value => value !== '') || empleosFiltrados.length !== empleos.length) && (
                <Row className="mt-2">
                  <Col>
                    <small className="text-muted">
                      Mostrando {empleosFiltrados.length} de {empleos.length} empleos
                    </small>
                  </Col>
                </Row>
              )}
            </Card.Body>

            <Card.Body>
              {empleos.length === 0 ? (
                <div className="text-center py-5">
                  <p className="text-muted">No tienes empleos publicados todavía</p>
                  <Button 
                    variant="primary" 
                    onClick={() => navigate('/empresa/publicar-puesto')}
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
                        <th>Fecha</th>
                        <th>Puesto</th>
                        <th>Sueldo</th>
                        <th>Área</th>
                        <th>Jornada</th>
                        <th>Modalidad</th>
                        <th>Urgente</th>
                        <th>Aplicaciones</th>
                        <th>Estado</th>
                        <th>Modificado</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {empleosFiltrados.map((empleo) => (
                        <tr key={empleo.id}>
                          <td>
                            <small>
                              <FaCalendarAlt className="me-1" />
                              {empleo.fecha_publicacion ? new Date(empleo.fecha_publicacion).toLocaleDateString('es-GT', {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric'
                              }) : 'N/A'}
                            </small>
                          </td>
                          <td className="fw-bold">{empleo.nombre_puesto}</td>
                          <td>Q{empleo.sueldo?.toLocaleString()}</td>
                          <td>
                            <small>{empleo.area_trabajo}</small>
                          </td>
                          <td>
                            <small>{empleo.jornada_laboral}</small>
                          </td>
                          <td>
                            <small>{empleo.modalidad_trabajo}</small>
                          </td>
                          <td>
                          <Badge bg={empleo.urgente === 1 || empleo.urgente === '1' || empleo.urgente === true ? 'danger' : 'secondary'}>
                            {empleo.urgente === 1 || empleo.urgente === '1' || empleo.urgente === true ? 'Urgente' : 'Normal'}
                          </Badge>
                        </td>
                          <td>
                            <Badge bg="info">
                              {empleo.total_aplicaciones || 0}
                            </Badge>
                          </td>
                          <td>
                            <Badge bg={empleo.estado === 'Activo' ? 'success' : 'secondary'}>
                              {empleo.estado || 'Activo'}
                            </Badge>
                          </td>
                          <td>
                            <Badge bg={empleo.modificado === 1 || empleo.modificado === '1' ? 'warning' : 'success'}>
                              {empleo.modificado === 1 || empleo.modificado === '1' ? 'Sí' : 'No'}
                            </Badge>
                          </td>
                          <td>
                            <div className="d-flex gap-1">
                              {puedeEditarEmpleo(empleo) ? (
                                <Button
                                  variant="outline-primary"
                                  size="sm"
                                  onClick={() => handleEditEmpleo(empleo)}
                                  title="Editar empleo"
                                >
                                  <FaEdit />
                                </Button>
                              ) : (
                                <Button
                                  variant="outline-secondary"
                                  size="sm"
                                  disabled
                                  title="Ya no se puede modificar"
                                >
                                  <FaEdit />
                                </Button>
                              )}
                              
                              {empleo.estado === 'Activo' && empleo.total_aplicaciones > 0 && (
                                <Button
                                  variant="outline-danger"
                                  size="sm"
                                  onClick={() => handleFinalizarProcesoEmpleo(empleo)}
                                  title="Finalizar proceso completo"
                                >
                                  <FaTimesCircle />
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                  
                  {empleosFiltrados.length === 0 && empleos.length > 0 && (
                    <div className="text-center py-5">
                      <p className="text-muted">No hay empleos que coincidan con los filtros seleccionados</p>
                      <Button variant="outline-secondary" onClick={handleClearEmpleoFilters}>
                        Limpiar filtros
                      </Button>
                    </div>
                  )}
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

      {/* Modal de Reporte de Usuario */}
      <Modal show={showReportModal} onHide={() => setShowReportModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            <FaExclamationTriangle className="text-danger me-2" />
            Reportar Usuario
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedUsuarioReporte && (
            <>
              <Alert variant="warning" className="mb-3">
                <strong>Usuario a reportar:</strong> {selectedUsuarioReporte.nombreCompleto}<br />
                <strong>Puesto aplicado:</strong> {selectedUsuarioReporte.puesto}<br />
                <small className="text-muted">
                  Por favor, proporciona información detallada y veraz sobre el problema encontrado.
                </small>
              </Alert>
              
              <Form>
                <Form.Group className="mb-3">
                  <Form.Label>Motivo del Reporte *</Form.Label>
                  <Form.Select
                    name="motivo"
                    value={reportForm.motivo}
                    onChange={handleReportFormChange}
                    required
                  >
                    <option value="">Seleccionar motivo</option>
                    {motivosReporte.map((motivo, index) => (
                      <option key={index} value={motivo}>
                        {motivo}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Descripción Detallada *</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={5}
                    name="descripcion"
                    value={reportForm.descripcion}
                    onChange={handleReportFormChange}
                    placeholder="Describe detalladamente el problema o comportamiento que motivó este reporte. Incluye fechas, situaciones específicas y cualquier evidencia relevante."
                    required
                  />
                  <Form.Text className="text-muted">
                    Mínimo 20 caracteres. Se específico y objetivo en tu descripción.
                  </Form.Text>
                </Form.Group>

                <Alert variant="info" className="mb-0">
                  <small>
                    <strong>Nota:</strong> Los reportes falsos o malintencionados pueden resultar en acciones contra tu cuenta. 
                    Todos los reportes son revisados por nuestro equipo de administración.
                  </small>
                </Alert>
              </Form>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowReportModal(false)}>
            Cancelar
          </Button>
          <Button 
            variant="danger" 
            onClick={handleEnviarReporte}
            disabled={loadingReport || !reportForm.motivo || reportForm.descripcion.length < 20}
          >
            {loadingReport ? (
              <>
                <Spinner animation="border" size="sm" className="me-2" />
                Enviando Reporte...
              </>
            ) : (
              <>
                <FaExclamationTriangle className="me-2" />
                Enviar Reporte
              </>
            )}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Modal de Finalizar Proceso de Empleo */}
      <Modal show={showFinalizarEmpleoModal} onHide={() => setShowFinalizarEmpleoModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            <FaTimesCircle className="text-danger me-2" />
            Finalizar Proceso de Empleo
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedEmpleoFinalizar && (
            <>
              <Alert variant="danger" className="mb-3">
                <h6 className="alert-heading">¡Atención! Esta acción no se puede deshacer</h6>
                <p className="mb-2">
                  Estás a punto de finalizar completamente el proceso de selección para:
                </p>
                <p className="mb-2">
                  <strong>Puesto:</strong> {selectedEmpleoFinalizar.nombre_puesto}<br />
                  <strong>Aplicaciones activas:</strong> {selectedEmpleoFinalizar.total_aplicaciones || 0}
                </p>
                <hr />
                <p className="mb-0">
                  <strong>Esto significa que:</strong>
                </p>
                <ul className="mb-0">
                  <li>Todas las aplicaciones pendientes se marcarán como "Proceso Finalizado"</li>
                  <li>Se enviará un correo electrónico automático a todos los aplicantes</li>
                  <li>El empleo se marcará como finalizado</li>
                  <li>No se podrán recibir más aplicaciones para este puesto</li>
                </ul>
              </Alert>
              
              <Alert variant="info">
                <strong>Mensaje que recibirán los aplicantes:</strong><br />
                <em>
                  "Estimado/a aplicante, le informamos que el proceso de selección para el puesto de 
                  {selectedEmpleoFinalizar.nombre_puesto} ha finalizado. Agradecemos su interés y 
                  participación en nuestro proceso de selección."
                </em>
              </Alert>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowFinalizarEmpleoModal(false)}>
            Cancelar
          </Button>
          <Button 
            variant="danger" 
            onClick={handleConfirmarFinalizacionEmpleo}
            disabled={loadingFinalizarEmpleo}
          >
            {loadingFinalizarEmpleo ? (
              <>
                <Spinner animation="border" size="sm" className="me-2" />
                Finalizando Proceso...
              </>
            ) : (
              <>
                <FaTimesCircle className="me-2" />
                Confirmar Finalización
              </>
            )}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Modal de Edición de Empleo */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)} size="xl">
        <Modal.Header closeButton>
          <Modal.Title>Editar Empleo</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Alert variant="info" className="mb-3">
            <strong>Nota:</strong> Solo puedes modificar cada empleo una vez. Después de guardar los cambios, no podrás editarlo nuevamente.
          </Alert>
          <Form>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Nombre del Puesto *</Form.Label>
                  <Form.Control
                    type="text"
                    name="nombre_puesto"
                    value={editForm.nombre_puesto}
                    onChange={handleEditFormChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Sueldo (Q) *</Form.Label>
                  <Form.Control
                    type="number"
                    name="sueldo"
                    value={editForm.sueldo}
                    onChange={handleEditFormChange}
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    required
                  />
                  {editForm.sueldo && (
                    <Form.Text className="text-muted">
                      Q{formatearSalario(editForm.sueldo)}
                    </Form.Text>
                  )}
                </Form.Group>
              </Col>
            </Row>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Tipo de Contrato *</Form.Label>
                  <Form.Select
                    name="id_tipo_contrato"
                    value={editForm.id_tipo_contrato}
                    onChange={handleEditFormChange}
                    required
                  >
                    <option value="">Seleccionar tipo de contrato</option>
                    {CATALOGOS_ESTATICOS.tipos_contrato.map(tipo => (
                      <option key={tipo.id} value={tipo.id}>
                        {tipo.contrato.charAt(0).toUpperCase() + tipo.contrato.slice(1)}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Jornada Laboral *</Form.Label>
                  <Form.Select
                    name="id_jornada_laboral"
                    value={editForm.id_jornada_laboral}
                    onChange={handleEditFormChange}
                    required
                  >
                    <option value="">Seleccionar jornada laboral</option>
                    {CATALOGOS_ESTATICOS.jornadas_laborales.map(jornada => (
                      <option key={jornada.id} value={jornada.id}>
                        {jornada.jornada.charAt(0).toUpperCase() + jornada.jornada.slice(1)}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Modalidad de Trabajo *</Form.Label>
                  <Form.Select
                    name="id_modalidad_trabajo"
                    value={editForm.id_modalidad_trabajo}
                    onChange={handleEditFormChange}
                    required
                  >
                    <option value="">Seleccionar modalidad</option>
                    {CATALOGOS_ESTATICOS.modalidades_trabajo.map(modalidad => (
                      <option key={modalidad.id} value={modalidad.id}>
                        {modalidad.modalidad.charAt(0).toUpperCase() + modalidad.modalidad.slice(1)}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Área de Trabajo *</Form.Label>
                  <Form.Select
                    name="id_area_trabajo"
                    value={editForm.id_area_trabajo}
                    onChange={handleEditFormChange}
                    required
                  >
                    <option value="">Seleccionar área de trabajo</option>
                    {CATALOGOS_ESTATICOS.areas_trabajo.map(area => (
                      <option key={area.id} value={area.id}>
                        {area.area_trabajo}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Descripción del Puesto *</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                name="descripcion"
                value={editForm.descripcion}
                onChange={handleEditFormChange}
                placeholder="Describe las responsabilidades, requisitos y beneficios del puesto..."
                required
              />
            </Form.Group>

            {/* Requerimientos */}
            <Form.Group className="mb-3">
              <Form.Label>Requerimientos</Form.Label>
              <div className="border rounded p-3">
                {Object.entries(requerimientosPorCategoria).map(([categoria, requerimientos]) => (
                  <div key={categoria} className="mb-3">
                    <h6 className="text-primary mb-2">{categoria}</h6>
                    <Row>
                      {requerimientos.map(req => (
                        <Col md={6} key={req.id}>
                          <Form.Check
                            type="checkbox"
                            id={`req-${req.id}`}
                            label={req.requerimiento}
                            checked={editForm.requerimientos.includes(req.id)}
                            onChange={() => handleRequerimientoToggle(req.id)}
                          />
                        </Col>
                      ))}
                    </Row>
                  </div>
                ))}
              </div>
            </Form.Group>

            {/* Urgente */}
            <Form.Group className="mb-3">
              <Form.Check
                type="checkbox"
                id="urgente"
                name="urgente"
                label="Marcar como urgente"
                checked={editForm.urgente}
                onChange={handleEditFormChange}
              />
              <Form.Text className="text-muted">
                Los empleos marcados como urgentes aparecerán destacados en las búsquedas
              </Form.Text>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowEditModal(false)}>
            Cancelar
          </Button>
          <Button 
            variant="primary" 
            onClick={handleSaveEmpleo}
            disabled={loadingEdit}
          >
            {loadingEdit ? (
              <>
                <Spinner animation="border" size="sm" className="me-2" />
                Guardando...
              </>
            ) : (
              'Guardar Cambios'
            )}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default EmpresaDashboard;