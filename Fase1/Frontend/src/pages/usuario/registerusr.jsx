import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Form, Button, Alert, Container, Row, Col, Card, FloatingLabel } from 'react-bootstrap';
import { FaUser, FaLock, FaEnvelope, FaIdCard, FaVenusMars, FaMapMarkerAlt, FaPhone, FaCalendarAlt } from 'react-icons/fa';

const RegisterUsuario = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    nombre: '',
    apellidos: '',
    cui: '',
    genero: '',
    direccion: '',
    telefono: '',
    fechaNacimiento: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);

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

    if (!formData.nombre.trim()) newErrors.nombre = 'Nombre es requerido';
    if (!formData.apellidos.trim()) newErrors.apellidos = 'Apellidos son requeridos';
    if (!formData.cui.trim()) newErrors.cui = 'CUI es requerido';
    if (!formData.genero) newErrors.genero = 'Género es requerido';
    if (!formData.direccion.trim()) newErrors.direccion = 'Dirección es requerida';
    if (!formData.telefono.trim()) newErrors.telefono = 'Teléfono es requerido';
    if (!formData.fechaNacimiento) newErrors.fechaNacimiento = 'Fecha de nacimiento es requerida';
    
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
      setTimeout(() => navigate('/loginusr'), 2000);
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
                  <h2 className="fw-bold text-success">
                    <FaUser className="me-2" />
                    Registro de Usuario
                  </h2>
                  <p className="text-muted">
                    Completa el formulario para acceder a todas las funcionalidades
                  </p>
                </div>

                <Form onSubmit={handleSubmit}>
                  {/* Sección de información personal */}
                  <div className="mb-4">
                    <h5 className="mb-3 text-success">
                      <FaUser className="me-2" />
                      Información Personal
                    </h5>
                    
                    <Row>
                      <Col md={6} className="mb-3">
                        <FloatingLabel controlId="nombre" label="Nombre*" className="mb-3">
                          <Form.Control
                            type="text"
                            name="nombre"
                            placeholder="Nombre"
                            value={formData.nombre}
                            onChange={handleChange}
                            isInvalid={!!errors.nombre}
                            className="border-2"
                          />
                          <Form.Control.Feedback type="invalid">
                            {errors.nombre}
                          </Form.Control.Feedback>
                        </FloatingLabel>
                      </Col>
                      <Col md={6} className="mb-3">
                        <FloatingLabel controlId="apellidos" label="Apellidos*" className="mb-3">
                          <Form.Control
                            type="text"
                            name="apellidos"
                            placeholder="Apellidos"
                            value={formData.apellidos}
                            onChange={handleChange}
                            isInvalid={!!errors.apellidos}
                            className="border-2"
                          />
                          <Form.Control.Feedback type="invalid">
                            {errors.apellidos}
                          </Form.Control.Feedback>
                        </FloatingLabel>
                      </Col>
                    </Row>

                    <Row>
                      <Col md={6} className="mb-3">
                        <FloatingLabel controlId="cui" label="CUI*" className="mb-3">
                          <Form.Control
                            type="text"
                            name="cui"
                            placeholder="CUI"
                            value={formData.cui}
                            onChange={handleChange}
                            isInvalid={!!errors.cui}
                            className="border-2"
                          />
                          <Form.Control.Feedback type="invalid">
                            {errors.cui}
                          </Form.Control.Feedback>
                        </FloatingLabel>
                      </Col>
                      <Col md={6} className="mb-3">
                        <FloatingLabel controlId="genero" label="Género*" className="mb-3">
                          <Form.Select
                            name="genero"
                            value={formData.genero}
                            onChange={handleChange}
                            isInvalid={!!errors.genero}
                            className="border-2"
                          >
                            <option value="">Seleccionar...</option>
                            <option value="masculino">Masculino</option>
                            <option value="femenino">Femenino</option>
                            <option value="otro">Otro</option>
                          </Form.Select>
                          <Form.Control.Feedback type="invalid">
                            {errors.genero}
                          </Form.Control.Feedback>
                        </FloatingLabel>
                      </Col>
                    </Row>

                    <FloatingLabel controlId="direccion" label="Dirección*" className="mb-3">
                      <Form.Control
                        type="text"
                        name="direccion"
                        placeholder="Dirección"
                        value={formData.direccion}
                        onChange={handleChange}
                        isInvalid={!!errors.direccion}
                        className="border-2"
                      />
                      <Form.Control.Feedback type="invalid">
                        {errors.direccion}
                      </Form.Control.Feedback>
                    </FloatingLabel>

                    <Row>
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
                      <Col md={6} className="mb-3">
                        <FloatingLabel controlId="fechaNacimiento" label="Fecha de Nacimiento*" className="mb-3">
                          <Form.Control
                            type="date"
                            name="fechaNacimiento"
                            value={formData.fechaNacimiento}
                            onChange={handleChange}
                            isInvalid={!!errors.fechaNacimiento}
                            className="border-2"
                          />
                          <Form.Control.Feedback type="invalid">
                            {errors.fechaNacimiento}
                          </Form.Control.Feedback>
                        </FloatingLabel>
                      </Col>
                    </Row>
                  </div>

                  {/* Sección de credenciales */}
                  <div className="mb-4">
                    <h5 className="mb-3 text-success">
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
                    <Button variant="success" type="submit" size="lg" className="py-2 fw-bold">
                      Registrar Usuario
                    </Button>
                  </div>

                  <div className="text-center mt-3">
                    <p className="text-muted">
                      ¿Ya tienes cuenta?{' '}
                      <Link to="/loginusr" className="text-success fw-semibold text-decoration-none">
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

export default RegisterUsuario;