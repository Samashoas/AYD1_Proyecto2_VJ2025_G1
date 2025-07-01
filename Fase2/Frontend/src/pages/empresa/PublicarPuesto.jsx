import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner, Badge, ToggleButton, ToggleButtonGroup } from 'react-bootstrap';
import { ArrowLeft, Plus, Building, Cash, FileEarmarkText, InfoCircle, ExclamationTriangle } from 'react-bootstrap-icons';
import { empleosEmpresaApi } from '../../services/empresaApi';

// Mapeo estático basado en los inserts de la base de datos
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

const PublicarPuesto = () => {
  const navigate = useNavigate();
  
  // Estados para los catálogos (ahora usando datos estáticos)
  const [catalogos, setCatalogos] = useState(CATALOGOS_ESTATICOS);
  
  // Estados del formulario
  const [formData, setFormData] = useState({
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
  
  // Estados de control
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [empresaData, setEmpresaData] = useState(null);

  // Cargar datos iniciales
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

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
  
    if (type === 'checkbox') {
      const numValue = parseInt(value);
      
      console.log('Checkbox cambio:', {
        name,
        value,
        numValue,
        checked,
        requerimientosActuales: formData.requerimientos
      });
      
      setFormData(prev => {
        const nuevosRequerimientos = checked 
          ? [...prev.requerimientos, numValue]
          : prev.requerimientos.filter(req => req !== numValue);
        
        console.log('Nuevos requerimientos:', nuevosRequerimientos);
        
        return {
          ...prev,
          requerimientos: nuevosRequerimientos
        };
      });
    } else if (name === 'urgente') {
      // Manejar el toggle de urgente
      setFormData(prev => ({
        ...prev,
        urgente: !prev.urgente
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: name.includes('id_') ? (value ? parseInt(value) : '') : value
      }));
    }
    
    // Limpiar error del campo
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.nombre_puesto.trim()) {
      newErrors.nombre_puesto = 'El nombre del puesto es requerido';
    }
    
    if (!formData.sueldo || parseFloat(formData.sueldo) <= 0) {
      newErrors.sueldo = 'El sueldo debe ser mayor a 0';
    }
    
    if (!formData.descripcion.trim()) {
      newErrors.descripcion = 'La descripción es requerida';
    }
    
    if (!formData.id_tipo_contrato) {
      newErrors.id_tipo_contrato = 'Seleccione un tipo de contrato';
    }
    
    if (!formData.id_jornada_laboral) {
      newErrors.id_jornada_laboral = 'Seleccione una jornada laboral';
    }
    
    if (!formData.id_modalidad_trabajo) {
      newErrors.id_modalidad_trabajo = 'Seleccione una modalidad de trabajo';
    }
    
    if (!formData.id_area_trabajo) {
      newErrors.id_area_trabajo = 'Seleccione un área de trabajo';
    }
    
    if (!Array.isArray(formData.requerimientos) || formData.requerimientos.length === 0) {
      newErrors.requerimientos = 'Debe seleccionar al menos un requerimiento';
    }
    
    console.log('Validación de requerimientos:');
    console.log('- Es array:', Array.isArray(formData.requerimientos));
    console.log('- Longitud:', formData.requerimientos?.length);
    console.log('- Contenido:', formData.requerimientos);
    
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('Enviando formulario...');
    
    const newErrors = validateForm();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    
    try {
      setIsLoading(true);
      setErrors({});
      
      const dataToSend = {
        nombre_puesto: formData.nombre_puesto,
        sueldo: parseFloat(formData.sueldo),
        descripcion: formData.descripcion,
        id_tipo_contrato: parseInt(formData.id_tipo_contrato),
        id_jornada_laboral: parseInt(formData.id_jornada_laboral),
        id_modalidad_trabajo: parseInt(formData.id_modalidad_trabajo),
        id_area_trabajo: parseInt(formData.id_area_trabajo),
        requerimientos: formData.requerimientos,
        urgente: formData.urgente
      };
      
      console.log('Datos a enviar:', dataToSend);
      
      await empleosEmpresaApi.publicarEmpleo(dataToSend);
    
      setSuccess(true);
      setTimeout(() => {
        navigate('/empresa/eps');
      }, 2000);
      
    } catch (error) {
      console.error('Error al publicar empleo:', error);
      setErrors({ general: error.message || 'Error al publicar el empleo' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    navigate('/empresa/eps');
  };

  // Función para formatear salario
  const formatearSalario = (valor) => {
    if (!valor) return '';
    return new Intl.NumberFormat('es-GT', {
      style: 'currency',
      currency: 'GTQ',
      minimumFractionDigits: 2
    }).format(valor);
  };

  // Agrupar requerimientos por categoría
  const requerimientosPorCategoria = catalogos.requerimientos.reduce((acc, req) => {
    if (!acc[req.categoria]) {
      acc[req.categoria] = [];
    }
    acc[req.categoria].push(req);
    return acc;
  }, {});

  return (
    <Container fluid className="p-4" style={{ backgroundColor: '#f8f9fa', minHeight: '100vh' }}>
      <Row className="justify-content-center">
        <Col xl={10} lg={12}>
          {/* Header */}
          <div className="d-flex align-items-center mb-4">
            <Button variant="outline-secondary" onClick={handleBack} className="me-3">
              <ArrowLeft className="me-2" /> Volver
            </Button>
            <div>
              <h1 className="mb-0">Publicar Nuevo Puesto</h1>
              <p className="text-muted mb-0">
                Complete la información del puesto de trabajo para {empresaData?.nombre}
              </p>
            </div>
          </div>

          {/* Alerts */}
          {success && (
            <Alert variant="success" className="mb-4">
              <strong>¡Éxito!</strong> El puesto ha sido publicado correctamente. Redirigiendo al dashboard...
            </Alert>
          )}

          {errors.general && (
            <Alert variant="danger" className="mb-4">
              <strong>Error:</strong> {errors.general}
            </Alert>
          )}

          {/* Formulario */}
          <Card className="shadow">
            <Card.Header className="bg-primary text-white">
              <h4 className="mb-0 d-flex align-items-center">
                <Plus className="me-2" />
                Información del Puesto
              </h4>
            </Card.Header>
            
            <Card.Body className="p-4">
              <Form onSubmit={handleSubmit}>
                {/* Información Básica */}
                <Row className="mb-4">
                  <Col>
                    <h5 className="mb-3 d-flex align-items-center">
                      <Building className="me-2 text-primary" />
                      Información Básica
                    </h5>
                  </Col>
                </Row>

                <Row className="mb-4">
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>
                        <strong>Nombre del Puesto *</strong>
                      </Form.Label>
                      <Form.Control
                        type="text"
                        name="nombre_puesto"
                        value={formData.nombre_puesto}
                        onChange={handleChange}
                        placeholder="Ej: Desarrollador Full Stack, Contador, Vendedor..."
                        isInvalid={!!errors.nombre_puesto}
                        size="lg"
                      />
                      <Form.Control.Feedback type="invalid">
                        {errors.nombre_puesto}
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Col>

                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>
                        <Cash className="me-2 text-success" />
                        <strong>Sueldo Mensual (GTQ) *</strong>
                      </Form.Label>
                      <Form.Control
                        type="number"
                        name="sueldo"
                        value={formData.sueldo}
                        onChange={handleChange}
                        placeholder="5000.00"
                        min="0"
                        step="0.01"
                        isInvalid={!!errors.sueldo}
                        size="lg"
                      />
                      <Form.Control.Feedback type="invalid">
                        {errors.sueldo}
                      </Form.Control.Feedback>
                      {formData.sueldo && (
                        <Form.Text className="text-success">
                          <strong>{formatearSalario(formData.sueldo)}</strong>
                        </Form.Text>
                      )}
                    </Form.Group>
                  </Col>
                </Row>

                <Row className="mb-4">
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>
                        <strong>Área de Trabajo *</strong>
                      </Form.Label>
                      <Form.Select
                        name="id_area_trabajo"
                        value={formData.id_area_trabajo}
                        onChange={handleChange}
                        isInvalid={!!errors.id_area_trabajo}
                        size="lg"
                      >
                        <option value="">-- Seleccione un área --</option>
                        {catalogos.areas_trabajo.map(area => (
                          <option key={area.id} value={area.id}>
                            {area.area_trabajo}
                          </option>
                        ))}
                      </Form.Select>
                      <Form.Control.Feedback type="invalid">
                        {errors.id_area_trabajo}
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Col>

                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>
                        <ExclamationTriangle className="me-2 text-warning" />
                        <strong>¿Es una vacante urgente? *</strong>
                      </Form.Label>
                      <div>
                        <ToggleButtonGroup
                          type="radio"
                          name="urgente"
                          value={formData.urgente}
                          onChange={(val) => setFormData(prev => ({ ...prev, urgente: val }))}
                          className="w-100"
                        >
                          <ToggleButton
                            id="urgente-si"
                            value={true}
                            variant={formData.urgente ? 'warning' : 'outline-secondary'}
                            className="me-2"
                          >
                            Sí
                          </ToggleButton>
                          <ToggleButton
                            id="urgente-no"
                            value={false}
                            variant={!formData.urgente ? 'secondary' : 'outline-secondary'}
                          >
                            No
                          </ToggleButton>
                        </ToggleButtonGroup>
                      </div>
                      <Form.Text className="text-muted">
                        <InfoCircle className="me-1" />
                        Las vacantes urgentes tendrán mayor visibilidad en la plataforma
                      </Form.Text>
                    </Form.Group>
                  </Col>
                </Row>

                {/* Detalles del Contrato */}
                <Row className="mb-4">
                  <Col>
                    <h5 className="mb-3 d-flex align-items-center">
                      <FileEarmarkText className="me-2 text-primary" />
                      Detalles del Contrato
                    </h5>
                  </Col>
                </Row>

                <Row className="mb-4">
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>
                        <strong>Tipo de Contrato *</strong>
                      </Form.Label>
                      <Form.Select
                        name="id_tipo_contrato"
                        value={formData.id_tipo_contrato}
                        onChange={handleChange}
                        isInvalid={!!errors.id_tipo_contrato}
                      >
                        <option value="">-- Seleccione tipo --</option>
                        {catalogos.tipos_contrato.map(tipo => (
                          <option key={tipo.id} value={tipo.id}>
                            {tipo.contrato.charAt(0).toUpperCase() + tipo.contrato.slice(1)}
                          </option>
                        ))}
                      </Form.Select>
                      <Form.Control.Feedback type="invalid">
                        {errors.id_tipo_contrato}
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Col>

                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>
                        <strong>Jornada Laboral *</strong>
                      </Form.Label>
                      <Form.Select
                        name="id_jornada_laboral"
                        value={formData.id_jornada_laboral}
                        onChange={handleChange}
                        isInvalid={!!errors.id_jornada_laboral}
                      >
                        <option value="">-- Seleccione jornada --</option>
                        {catalogos.jornadas_laborales.map(jornada => (
                          <option key={jornada.id} value={jornada.id}>
                            {jornada.jornada.charAt(0).toUpperCase() + jornada.jornada.slice(1)}
                          </option>
                        ))}
                      </Form.Select>
                      <Form.Control.Feedback type="invalid">
                        {errors.id_jornada_laboral}
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Col>

                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>
                        <strong>Modalidad de Trabajo *</strong>
                      </Form.Label>
                      <Form.Select
                        name="id_modalidad_trabajo"
                        value={formData.id_modalidad_trabajo}
                        onChange={handleChange}
                        isInvalid={!!errors.id_modalidad_trabajo}
                      >
                        <option value="">-- Seleccione modalidad --</option>
                        {catalogos.modalidades_trabajo.map(modalidad => (
                          <option key={modalidad.id} value={modalidad.id}>
                            {modalidad.modalidad.charAt(0).toUpperCase() + modalidad.modalidad.slice(1)}
                          </option>
                        ))}
                      </Form.Select>
                      <Form.Control.Feedback type="invalid">
                        {errors.id_modalidad_trabajo}
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Col>
                </Row>

                {/* Descripción */}
                <Row className="mb-4">
                  <Col>
                    <Form.Group className="mb-3">
                      <Form.Label>
                        <strong>Descripción del Puesto *</strong>
                      </Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={5}
                        name="descripcion"
                        value={formData.descripcion}
                        onChange={handleChange}
                        placeholder="Describa las responsabilidades principales, funciones, beneficios y cualquier información relevante del puesto..."
                        isInvalid={!!errors.descripcion}
                      />
                      <Form.Control.Feedback type="invalid">
                        {errors.descripcion}
                      </Form.Control.Feedback>
                      <Form.Text className="text-muted">
                        <InfoCircle className="me-1" />
                        Sea específico sobre las responsabilidades y beneficios del puesto
                      </Form.Text>
                    </Form.Group>
                  </Col>
                </Row>

                {/* Requerimientos */}
                <Row className="mb-4">
                  <Col>
                    <Form.Group className="mb-3">
                      <Form.Label>
                        <strong>Requerimientos del Puesto *</strong>
                      </Form.Label>
                      <Form.Text className="d-block mb-3 text-muted">
                        <InfoCircle className="me-1" />
                        Seleccione los requerimientos mínimos necesarios para el puesto. 
                        Puede seleccionar múltiples opciones de cada categoría.
                      </Form.Text>
                      
                      {errors.requerimientos && (
                        <Alert variant="danger" className="py-2">
                          {errors.requerimientos}
                        </Alert>
                      )}

                      {/* Requerimientos por categoría */}
                      {Object.entries(requerimientosPorCategoria).map(([categoria, reqs]) => (
                        <Card key={categoria} className="mb-3">
                          <Card.Header className="bg-light">
                            <h6 className="mb-0 text-primary">{categoria}</h6>
                          </Card.Header>
                          <Card.Body>
                            <Row>
                              {reqs.map(req => (
                                <Col md={6} sm={12} key={req.id} className="mb-2">
                                  <Form.Check
                                    type="checkbox"
                                    id={`req-${req.id}`}
                                    name="requerimientos"
                                    value={req.id}
                                    label={req.requerimiento}
                                    checked={formData.requerimientos.includes(req.id)}
                                    onChange={handleChange}
                                    className="p-2"
                                  />
                                </Col>
                              ))}
                            </Row>
                          </Card.Body>
                        </Card>
                      ))}
                      
                      {/* Resumen de requerimientos seleccionados */}
                      {formData.requerimientos.length > 0 && (
                        <Card className="mt-3 bg-success bg-opacity-10">
                          <Card.Body>
                            <h6 className="text-success mb-3">
                              ✅ Requerimientos seleccionados ({formData.requerimientos.length}):
                            </h6>
                            <div className="d-flex flex-wrap gap-2">
                              {formData.requerimientos.map(reqId => {
                                const req = catalogos.requerimientos.find(r => r.id === reqId);
                                return (
                                  <Badge key={reqId} bg="success">
                                    {req?.requerimiento}
                                  </Badge>
                                );
                              })}
                            </div>
                          </Card.Body>
                        </Card>
                      )}
                    </Form.Group>
                  </Col>
                </Row>

                {/* Botones */}
                <Row>
                  <Col className="d-flex justify-content-end gap-3">
                    <Button 
                      variant="outline-secondary" 
                      onClick={handleBack} 
                      disabled={isLoading}
                      size="lg"
                    >
                      Cancelar
                    </Button>
                    <Button 
                      type="submit" 
                      variant="primary" 
                      disabled={isLoading}
                      size="lg"
                    >
                      {isLoading ? (
                        <>
                          <Spinner size="sm" className="me-2" />
                          Publicando...
                        </>
                      ) : (
                        <>
                          <Plus className="me-2" />
                          Publicar Puesto
                        </>
                      )}
                    </Button>
                  </Col>
                </Row>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default PublicarPuesto;