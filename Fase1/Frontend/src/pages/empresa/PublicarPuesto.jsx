import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { ArrowLeft, Building, Cash, FileEarmarkText } from 'react-bootstrap-icons';
import { empleosEmpresaApi } from '../../services/empresaApi';

const PublicarPuesto = () => {
  const navigate = useNavigate();
  const [catalogos, setCatalogos] = useState({
    tipos_contrato: [],
    jornadas_laborales: [],
    modalidades_trabajo: [],
    areas_trabajo: [],
    requerimientos: []
  });
  
  const [formData, setFormData] = useState({
    nombre_puesto: '',
    sueldo: '',
    descripcion: '',
    id_tipo_contrato: '',
    id_jornada_laboral: '',
    id_modalidad_trabajo: '',
    id_area_trabajo: '',
    requerimientos: []
  });
  
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingCatalogos, setLoadingCatalogos] = useState(true);
  const [empresaData, setEmpresaData] = useState(null);

  useEffect(() => {
    // Verificar autenticación
    const token = localStorage.getItem('empresa_token');
    const empresa = localStorage.getItem('empresa_data');
    if (!token || !empresa) {
      navigate('/logineps');
      return;
    }
    
    try {
      setEmpresaData(JSON.parse(empresa));
      cargarCatalogos();
    } catch (error) {
      console.error('Error parsing empresa data:', error);
      navigate('/logineps');
    }
  }, [navigate]);

  const cargarCatalogos = async () => {
    try {
      setLoadingCatalogos(true);
      const response = await empleosEmpresaApi.obtenerCatalogos();
      setCatalogos(response);
    } catch (err) {
      console.error('Error al cargar catálogos:', err);
      setErrors({ general: 'Error al cargar los datos necesarios' });
    } finally {
      setLoadingCatalogos(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (type === 'checkbox') {
      // Manejar checkboxes para requerimientos
      setFormData(prev => ({
        ...prev,
        requerimientos: checked 
          ? [...prev.requerimientos, parseInt(value)]
          : prev.requerimientos.filter(req => req !== parseInt(value))
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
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
    
    if (formData.requerimientos.length === 0) {
      newErrors.requerimientos = 'Seleccione al menos un requerimiento';
    }
    
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const newErrors = validateForm();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    
    try {
      setIsLoading(true);
      setErrors({});
      
      const dataToSend = {
        ...formData,
        sueldo: parseFloat(formData.sueldo),
        id_tipo_contrato: parseInt(formData.id_tipo_contrato),
        id_jornada_laboral: parseInt(formData.id_jornada_laboral),
        id_modalidad_trabajo: parseInt(formData.id_modalidad_trabajo),
        id_area_trabajo: parseInt(formData.id_area_trabajo)
      };
      
      const response = await empleosEmpresaApi.publicarEmpleo(dataToSend);
      
      setSuccess(true);
      setTimeout(() => {
        navigate('/empresa/eps');
      }, 2000);
      
    } catch (error) {
      console.error('Error al publicar puesto:', error);
      setErrors({ general: error.message || 'Error al publicar el puesto' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    navigate('/empresa/eps');
  };

  if (loadingCatalogos) {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <div className="text-center">
          <Spinner animation="border" variant="primary" />
          <p className="mt-3">Cargando formulario...</p>
        </div>
      </Container>
    );
  }

  return (
    <Container fluid className="p-4" style={{ backgroundColor: '#f8f9fa', minHeight: '100vh' }}>
      <Row className="justify-content-center">
        <Col xl={8} lg={10}>
          {/* Header */}
          <div className="d-flex align-items-center mb-4">
            <Button variant="outline-secondary" onClick={handleBack} className="me-3">
              <ArrowLeft className="me-2" /> Volver
            </Button>
            <div>
              <h1 className="mb-0">Publicar Nuevo Puesto</h1>
              <p className="text-muted mb-0">Complete la información del puesto de trabajo</p>
            </div>
          </div>

          {/* Alerts */}
          {success && (
            <Alert variant="success" className="mb-4">
              <strong>¡Éxito!</strong> El puesto ha sido publicado correctamente. Redirigiendo...
            </Alert>
          )}

          {errors.general && (
            <Alert variant="danger" className="mb-4">
              <strong>Error:</strong> {errors.general}
            </Alert>
          )}

          {/* Form */}
          <Card>
            <Card.Body className="p-4">
              <Form onSubmit={handleSubmit}>
                <Row>
                  {/* Información básica */}
                  <Col md={6}>
                    <h5 className="mb-3">
                      <Building className="me-2" />
                      Información Básica
                    </h5>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Nombre del Puesto *</Form.Label>
                      <Form.Control
                        type="text"
                        name="nombre_puesto"
                        value={formData.nombre_puesto}
                        onChange={handleChange}
                        placeholder="Ej: Desarrollador Full Stack"
                        isInvalid={!!errors.nombre_puesto}
                      />
                      <Form.Control.Feedback type="invalid">
                        {errors.nombre_puesto}
                      </Form.Control.Feedback>
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label>
                        <Cash className="me-2" />
                        Sueldo Mensual (Q) *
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
                      />
                      <Form.Control.Feedback type="invalid">
                        {errors.sueldo}
                      </Form.Control.Feedback>
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label>Área de Trabajo *</Form.Label>
                      <Form.Select
                        name="id_area_trabajo"
                        value={formData.id_area_trabajo}
                        onChange={handleChange}
                        isInvalid={!!errors.id_area_trabajo}
                      >
                        <option value="">Seleccione un área</option>
                        {catalogos.areas_trabajo?.map(area => (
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

                  {/* Detalles del contrato */}
                  <Col md={6}>
                    <h5 className="mb-3">
                      <FileEarmarkText className="me-2" />
                      Detalles del Contrato
                    </h5>

                    <Form.Group className="mb-3">
                      <Form.Label>Tipo de Contrato *</Form.Label>
                      <Form.Select
                        name="id_tipo_contrato"
                        value={formData.id_tipo_contrato}
                        onChange={handleChange}
                        isInvalid={!!errors.id_tipo_contrato}
                      >
                        <option value="">Seleccione tipo</option>
                        {catalogos.tipos_contrato?.map(tipo => (
                          <option key={tipo.id} value={tipo.id}>
                            {tipo.contrato}
                          </option>
                        ))}
                      </Form.Select>
                      <Form.Control.Feedback type="invalid">
                        {errors.id_tipo_contrato}
                      </Form.Control.Feedback>
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label>Jornada Laboral *</Form.Label>
                      <Form.Select
                        name="id_jornada_laboral"
                        value={formData.id_jornada_laboral}
                        onChange={handleChange}
                        isInvalid={!!errors.id_jornada_laboral}
                      >
                        <option value="">Seleccione jornada</option>
                        {catalogos.jornadas_laborales?.map(jornada => (
                          <option key={jornada.id} value={jornada.id}>
                            {jornada.jornada}
                          </option>
                        ))}
                      </Form.Select>
                      <Form.Control.Feedback type="invalid">
                        {errors.id_jornada_laboral}
                      </Form.Control.Feedback>
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label>Modalidad de Trabajo *</Form.Label>
                      <Form.Select
                        name="id_modalidad_trabajo"
                        value={formData.id_modalidad_trabajo}
                        onChange={handleChange}
                        isInvalid={!!errors.id_modalidad_trabajo}
                      >
                        <option value="">Seleccione modalidad</option>
                        {catalogos.modalidades_trabajo?.map(modalidad => (
                          <option key={modalidad.id} value={modalidad.id}>
                            {modalidad.modalidad}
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
                <Row>
                  <Col>
                    <Form.Group className="mb-4">
                      <Form.Label>Descripción del Puesto *</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={4}
                        name="descripcion"
                        value={formData.descripcion}
                        onChange={handleChange}
                        placeholder="Describa las responsabilidades, funciones y cualquier información relevante del puesto..."
                        isInvalid={!!errors.descripcion}
                      />
                      <Form.Control.Feedback type="invalid">
                        {errors.descripcion}
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Col>
                </Row>

                {/* Requerimientos */}
                <Row>
                  <Col>
                    <Form.Group className="mb-4">
                      <Form.Label>Requerimientos *</Form.Label>
                      <small className="text-muted d-block mb-2">
                        Seleccione los requerimientos necesarios para el puesto
                      </small>
                      {errors.requerimientos && (
                        <div className="text-danger small mb-2">{errors.requerimientos}</div>
                      )}
                      <Row>
                        {catalogos.requerimientos?.map(req => (
                          <Col md={4} sm={6} key={req.id} className="mb-2">
                            <Form.Check
                              type="checkbox"
                              id={`req-${req.id}`}
                              name="requerimientos"
                              value={req.id}
                              label={req.requerimiento}
                              checked={formData.requerimientos.includes(req.id)}
                              onChange={handleChange}
                            />
                          </Col>
                        ))}
                      </Row>
                    </Form.Group>
                  </Col>
                </Row>

                {/* Botones */}
                <Row>
                  <Col className="d-flex justify-content-end gap-3">
                    <Button variant="outline-secondary" onClick={handleBack} disabled={isLoading}>
                      Cancelar
                    </Button>
                    <Button type="submit" variant="primary" disabled={isLoading}>
                      {isLoading ? (
                        <>
                          <Spinner size="sm" className="me-2" />
                          Publicando...
                        </>
                      ) : (
                        'Publicar Puesto'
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