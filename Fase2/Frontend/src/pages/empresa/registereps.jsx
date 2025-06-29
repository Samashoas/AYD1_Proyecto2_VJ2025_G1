import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Form, Button, Alert, Container, Row, Col, Card, FloatingLabel, Spinner } from 'react-bootstrap';
import { FaBuilding, FaIdCardAlt, FaMapMarkerAlt, FaPhone, FaBriefcase, FaEnvelope, FaLock, FaCamera, FaUpload } from 'react-icons/fa';
import { empresaAuth, girosNegocio } from '../../services/empresaApi'; 

const RegisterEmpresa = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    nombreEmpresa: '',
    nit: '',
    direccion: '',
    telefono: '',
    giroNegocioId: '',
    email: '',
    password: '',
    confirmPassword: '',
    foto: '' // NUEVO campo
  });
  
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [fotoPreview, setFotoPreview] = useState(null); // NUEVO estado

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === 'giroNegocioId' ? parseInt(value) || '' : value
    });
  };

  // NUEVA función para convertir archivo a base64
  const convertToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64 = reader.result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = error => reject(error);
    });
  };

  // NUEVA función para manejar subida de foto de instalaciones
  const handleFotoInstalacionesChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validar tipo de archivo
      if (!file.type.startsWith('image/')) {
        setErrors({...errors, foto: 'Solo se permiten archivos de imagen'});
        return;
      }
      
      // Validar tamaño (máximo 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setErrors({...errors, foto: 'La imagen no debe superar los 5MB'});
        return;
      }

      try {
        const base64 = await convertToBase64(file);
        setFormData({...formData, foto: base64});
        setFotoPreview(URL.createObjectURL(file));
        setErrors({...errors, foto: ''});
      } catch (error) {
        setErrors({...errors, foto: 'Error al procesar la imagen'});
      }
    }
  };

  const validateForm = () => {
    const newErrors = {};
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d]{8,}$/;

    if (!formData.nombreEmpresa.trim()) newErrors.nombreEmpresa = 'Nombre de empresa es requerido';
    if (!formData.nit.trim()) {
      newErrors.nit = 'NIT es requerido';
    } else if (formData.nit.length !== 9 || !/^\d+$/.test(formData.nit)) {
      newErrors.nit = 'NIT debe tener exactamente 9 dígitos';
    }
    
    if (!formData.direccion.trim()) newErrors.direccion = 'Dirección es requerida';
    if (!formData.telefono.trim()) {
      newErrors.telefono = 'Teléfono es requerido';
    } else if (!/^\d+$/.test(formData.telefono)) {
      newErrors.telefono = 'Teléfono debe contener solo números';
    }
    
    if (!formData.giroNegocioId) newErrors.giroNegocio = 'Giro de negocio es requerido';
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email es requerido';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email no válido';
    }

    if (!formData.password) {
      newErrors.password = 'Contraseña es requerida';
    } else if (!passwordRegex.test(formData.password)) {
      newErrors.password = 'Mínimo 8 caracteres con 1 mayúscula, 1 minúscula y 1 número';
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Las contraseñas no coinciden';
    }

    // NUEVA validación para foto de instalaciones
    if (!formData.foto) {
      newErrors.foto = 'Foto de instalaciones es requerida';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    setErrors({});

    try {
      const response = await empresaAuth.registrar(formData);
      setSuccess(true);
      setTimeout(() => navigate('/logineps'), 2000);
    } catch (err) {
      setErrors({ general: err.message });
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
        <Alert variant="success" className="text-center p-5 shadow">
          <div className="mb-3">
            <FaBuilding size={50} className="text-success" />
          </div>
          <h4 className="fw-bold">¡Registro exitoso!</h4>
          <p className="mb-3">Tu empresa ha sido registrada correctamente</p>
          <Alert variant="info" className="mt-3">
            <strong>Importante:</strong> Revisa tu correo electrónico para verificar tu cuenta empresarial antes de poder acceder al sistema.
          </Alert>
          <div className="d-flex align-items-center justify-content-center">
            <Spinner animation="border" size="sm" className="me-2" />
            <span>Redirigiendo al login...</span>
          </div>
        </Alert>
      </Container>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Container className="flex-grow-1 py-5">
        <Row className="justify-content-center">
          <Col lg={8}>
            <Card className="shadow-sm border-0">
              <Card.Body className="p-4 p-md-5">
                <div className="text-center mb-4">
                  <h2 className="fw-bold text-warning">
                    <FaBuilding className="me-2" />
                    Registro de Empresa
                  </h2>
                  <p className="text-muted">
                    Completa el formulario para registrar tu empresa en la plataforma
                  </p>
                </div>
                
                {errors.general && (
                  <Alert variant="danger" className="mb-4">
                    <strong>Error:</strong> {errors.general}
                  </Alert>
                )}

                <Form onSubmit={handleSubmit}>
                  {/* Sección de información de la empresa */}
                  <div className="mb-4">
                    <h5 className="mb-3 text-warning">
                      <FaBuilding className="me-2" />
                      Información de la Empresa
                    </h5>
                    
                    <FloatingLabel controlId="nombreEmpresa" label="Nombre de la empresa*" className="mb-3">
                      <Form.Control
                        type="text"
                        name="nombreEmpresa"
                        placeholder="Nombre de la empresa"
                        value={formData.nombreEmpresa}
                        onChange={handleChange}
                        isInvalid={!!errors.nombreEmpresa}
                        className="border-2"
                        disabled={isLoading}
                      />
                      <Form.Control.Feedback type="invalid">
                        {errors.nombreEmpresa}
                      </Form.Control.Feedback>
                    </FloatingLabel>

                    <Row>
                      <Col md={6} className="mb-3">
                        <FloatingLabel controlId="nit" label="NIT* (9 dígitos)">
                          <Form.Control
                            type="text"
                            name="nit"
                            placeholder="NIT"
                            value={formData.nit}
                            onChange={handleChange}
                            isInvalid={!!errors.nit}
                            className="border-2"
                            disabled={isLoading}
                            maxLength={9}
                          />
                          <Form.Control.Feedback type="invalid">
                            {errors.nit}
                          </Form.Control.Feedback>
                        </FloatingLabel>
                      </Col>
                      <Col md={6} className="mb-3">
                        <FloatingLabel controlId="telefono" label="Teléfono*">
                          <Form.Control
                            type="tel"
                            name="telefono"
                            placeholder="Teléfono"
                            value={formData.telefono}
                            onChange={handleChange}
                            isInvalid={!!errors.telefono}
                            className="border-2"
                            disabled={isLoading}
                          />
                          <Form.Control.Feedback type="invalid">
                            {errors.telefono}
                          </Form.Control.Feedback>
                        </FloatingLabel>
                      </Col>
                    </Row>

                    <FloatingLabel controlId="direccion" label="Dirección física*" className="mb-3">
                      <Form.Control
                        type="text"
                        name="direccion"
                        placeholder="Dirección física"
                        value={formData.direccion}
                        onChange={handleChange}
                        isInvalid={!!errors.direccion}
                        className="border-2"
                        disabled={isLoading}
                      />
                      <Form.Control.Feedback type="invalid">
                        {errors.direccion}
                      </Form.Control.Feedback>
                    </FloatingLabel>

                    <FloatingLabel controlId="giroNegocio" label="Giro de negocio*" className="mb-3">
                      <Form.Select
                        name="giroNegocioId"
                        value={formData.giroNegocioId}
                        onChange={handleChange}
                        isInvalid={!!errors.giroNegocio}
                        className="border-2"
                        disabled={isLoading}
                      >
                        <option value="">Seleccione un giro</option>
                        {girosNegocio.map((giro) => (
                          <option key={giro.id} value={giro.id}>
                            {giro.nombre}
                          </option>
                        ))}
                      </Form.Select>
                      <Form.Control.Feedback type="invalid">
                        {errors.giroNegocio}
                      </Form.Control.Feedback>
                    </FloatingLabel>
                  </div>

                  {/* NUEVA Sección de documentos */}
                  <div className="mb-4">
                    <h5 className="mb-3 text-warning">
                      <FaCamera className="me-2" />
                      Documentos
                    </h5>

                    <Form.Group className="mb-3">
                      <Form.Label className="fw-semibold">
                        <FaBuilding className="me-2" />
                        Foto de Instalaciones de la Empresa*
                      </Form.Label>
                      <div className="d-flex flex-column align-items-center">
                        {fotoPreview && (
                          <div className="mb-3">
                            <img 
                              src={fotoPreview} 
                              alt="Preview instalaciones" 
                              className="border rounded"
                              style={{ width: '200px', height: '150px', objectFit: 'cover' }}
                            />
                          </div>
                        )}
                        <Form.Control
                          type="file"
                          accept="image/*"
                          onChange={handleFotoInstalacionesChange}
                          isInvalid={!!errors.foto}
                          className="border-2"
                          disabled={isLoading}
                        />
                        <Form.Text className="text-muted small">
                          Solo imágenes. Máximo 5MB. Esta foto ayudará a verificar la legitimidad de tu empresa.
                        </Form.Text>
                        <Form.Control.Feedback type="invalid">
                          {errors.foto}
                        </Form.Control.Feedback>
                      </div>
                    </Form.Group>
                  </div>

                  {/* Sección de credenciales */}
                  <div className="mb-4">
                    <h5 className="mb-3 text-warning">
                      <FaLock className="me-2" />
                      Credenciales de Acceso
                    </h5>

                    <FloatingLabel controlId="email" label="Correo electrónico*" className="mb-3">
                      <Form.Control
                        type="email"
                        name="email"
                        placeholder="Correo electrónico"
                        value={formData.email}
                        onChange={handleChange}
                        isInvalid={!!errors.email}
                        className="border-2"
                        disabled={isLoading}
                      />
                      <Form.Control.Feedback type="invalid">
                        {errors.email}
                      </Form.Control.Feedback>
                    </FloatingLabel>

                    <Row>
                      <Col md={6} className="mb-3">
                        <FloatingLabel controlId="password" label="Contraseña*">
                          <Form.Control
                            type="password"
                            name="password"
                            placeholder="Contraseña"
                            value={formData.password}
                            onChange={handleChange}
                            isInvalid={!!errors.password}
                            className="border-2"
                            disabled={isLoading}
                          />
                          <Form.Text className="text-muted small">
                            Mínimo 8 caracteres con 1 mayúscula, 1 minúscula y 1 número
                          </Form.Text>
                          <Form.Control.Feedback type="invalid">
                            {errors.password}
                          </Form.Control.Feedback>
                        </FloatingLabel>
                      </Col>
                      <Col md={6} className="mb-3">
                        <FloatingLabel controlId="confirmPassword" label="Confirmar Contraseña*">
                          <Form.Control
                            type="password"
                            name="confirmPassword"
                            placeholder="Confirmar Contraseña"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            isInvalid={!!errors.confirmPassword}
                            className="border-2"
                            disabled={isLoading}
                          />
                          <Form.Control.Feedback type="invalid">
                            {errors.confirmPassword}
                          </Form.Control.Feedback>
                        </FloatingLabel>
                      </Col>
                    </Row>
                  </div>

                  <div className="d-grid mb-3">
                    <Button 
                      variant="warning" 
                      type="submit" 
                      size="lg" 
                      className="py-2 fw-bold"
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <>
                          <Spinner 
                            animation="border" 
                            size="sm" 
                            className="me-2" 
                          />
                          Registrando empresa...
                        </>
                      ) : (
                        <>
                          <FaUpload className="me-2" />
                          Registrar Empresa
                        </>
                      )}
                    </Button>
                  </div>

                  <div className="text-center mt-3">
                    <p className="text-muted">
                      ¿Ya tienes cuenta?{' '}
                      <Link to="/logineps" className="text-warning fw-semibold text-decoration-none">
                        Inicia sesión aquí
                      </Link>
                    </p>
                  </div>
                </Form>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>

      <footer className="bg-dark text-white text-center py-3 mt-auto">
        <Container>
          <p className="mb-0">© {new Date().getFullYear()} TechTrabajo - Todos los derechos reservados</p>
        </Container>
      </footer>
    </div>
  );
};

export default RegisterEmpresa;