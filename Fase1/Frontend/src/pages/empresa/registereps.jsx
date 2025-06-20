import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Form, Button, Alert, Container, Row, Col, Card, FloatingLabel } from 'react-bootstrap';
import { FaBuilding, FaIdCardAlt, FaMapMarkerAlt, FaPhone, FaBriefcase, FaEnvelope, FaLock } from 'react-icons/fa';

const RegisterEmpresa = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    nombreEmpresa: '',
    nit: '',
    direccion: '',
    telefono: '',
    giroNegocio: '', // Ahora será un valor seleccionado del combo box
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);

  // Datos mapeados para el combo box (simulando respuesta de BD/API)
  const girosNegocios = [
    'Restaurante',
    'Tienda de Ropa',
    'Papelería',
    'Farmacia',
    'Ferretería',
    'Supermercado',
    'Panadería',
    'Finanzas',
    'Estética/Salón de Belleza',
    'Tienda de Electrónica',
    'Librería',
    'Tienda de Mascotas',
    'Centro de Copiado',
    'Venta de Celulares',
    'Agencia de Viajes'
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const validateForm = () => {
    const newErrors = {};
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d]{8,}$/;

    if (!formData.nombreEmpresa.trim()) newErrors.nombreEmpresa = 'Nombre de empresa es requerido';
    if (!formData.nit.trim()) newErrors.nit = 'NIT es requerido';
    if (!formData.direccion.trim()) newErrors.direccion = 'Dirección es requerida';
    if (!formData.telefono.trim()) newErrors.telefono = 'Teléfono es requerido';
    if (!formData.giroNegocio.trim()) newErrors.giroNegocio = 'Giro de negocio es requerido';
    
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

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      setSuccess(true);
      setTimeout(() => navigate('/logineps'), 2000);
    }
  };

  if (success) {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
        <Alert variant="success" className="text-center p-5 shadow">
          <h4 className="fw-bold">¡Registro exitoso!</h4>
          <p className="mb-0">Serás redirigido al login automáticamente</p>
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
                      />
                      <Form.Control.Feedback type="invalid">
                        {errors.nombreEmpresa}
                      </Form.Control.Feedback>
                    </FloatingLabel>

                    <Row>
                      <Col md={6} className="mb-3">
                        <FloatingLabel controlId="nit" label="NIT*" className="mb-3">
                          <Form.Control
                            type="text"
                            name="nit"
                            placeholder="NIT"
                            value={formData.nit}
                            onChange={handleChange}
                            isInvalid={!!errors.nit}
                            className="border-2"
                          />
                          <Form.Control.Feedback type="invalid">
                            {errors.nit}
                          </Form.Control.Feedback>
                        </FloatingLabel>
                      </Col>
                      <Col md={6} className="mb-3">
                        <FloatingLabel controlId="telefono" label="Teléfono*" className="mb-3">
                          <Form.Control
                            type="tel"
                            name="telefono"
                            placeholder="Teléfono"
                            value={formData.telefono}
                            onChange={handleChange}
                            isInvalid={!!errors.telefono}
                            className="border-2"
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
                      />
                      <Form.Control.Feedback type="invalid">
                        {errors.direccion}
                      </Form.Control.Feedback>
                    </FloatingLabel>

                    <FloatingLabel controlId="giroNegocio" label="Giro de negocio*" className="mb-3">
                      <Form.Select
                        name="giroNegocio"
                        value={formData.giroNegocio}
                        onChange={handleChange}
                        isInvalid={!!errors.giroNegocio}
                        className="border-2"
                      >
                        <option value="">Seleccione un giro</option>
                        {girosNegocios.map((giro, index) => (
                          <option key={index} value={giro}>
                            {giro}
                          </option>
                        ))}
                      </Form.Select>
                      <Form.Control.Feedback type="invalid">
                        {errors.giroNegocio}
                      </Form.Control.Feedback>
                    </FloatingLabel>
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
                      />
                      <Form.Control.Feedback type="invalid">
                        {errors.email}
                      </Form.Control.Feedback>
                    </FloatingLabel>

                    <Row>
                      <Col md={6} className="mb-3">
                        <FloatingLabel controlId="password" label="Contraseña*" className="mb-3">
                          <Form.Control
                            type="password"
                            name="password"
                            placeholder="Contraseña"
                            value={formData.password}
                            onChange={handleChange}
                            isInvalid={!!errors.password}
                            className="border-2"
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
                        <FloatingLabel controlId="confirmPassword" label="Confirmar Contraseña*" className="mb-3">
                          <Form.Control
                            type="password"
                            name="confirmPassword"
                            placeholder="Confirmar Contraseña"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            isInvalid={!!errors.confirmPassword}
                            className="border-2"
                          />
                          <Form.Control.Feedback type="invalid">
                            {errors.confirmPassword}
                          </Form.Control.Feedback>
                        </FloatingLabel>
                      </Col>
                    </Row>
                  </div>

                  <div className="d-grid mb-3">
                    <Button variant="warning" type="submit" size="lg" className="py-2 fw-bold">
                      Registrar Empresa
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