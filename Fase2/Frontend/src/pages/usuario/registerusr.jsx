import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Form, Button, Alert, Container, Row, Col, Card, FloatingLabel, Spinner } from 'react-bootstrap';
import { FaUser, FaLock, FaEnvelope, FaIdCard, FaVenusMars, FaMapMarkerAlt, FaPhone, FaCalendarAlt, FaCamera, FaFilePdf, FaUpload } from 'react-icons/fa';
import { usuarioApi } from '../../services/usrApi';

const RegisterUsuario = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    nombre: '',
    apellido: '',
    cui: '',
    genero: '',
    direccion: '',
    telefono: '',
    fechaNacimiento: '',
    correo: '',
    password: '',
    confirmPassword: '',
    foto: '',
    dpi: '',
    estado_correo: true
  });
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [fotoPreview, setFotoPreview] = useState(null);
  const [dpiFileName, setDpiFileName] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  // Función para convertir archivo a base64
  const convertToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        // Remover el prefijo "data:image/jpeg;base64," o similar
        const base64 = reader.result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = error => reject(error);
    });
  };

  // Manejar subida de foto de perfil
  const handleFotoChange = async (e) => {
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

  // Manejar subida de DPI
  const handleDpiChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validar tipo de archivo
      if (file.type !== 'application/pdf') {
        setErrors({...errors, dpi: 'Solo se permiten archivos PDF'});
        return;
      }
      
      // Validar tamaño (máximo 10MB)
      if (file.size > 10 * 1024 * 1024) {
        setErrors({...errors, dpi: 'El PDF no debe superar los 10MB'});
        return;
      }

      try {
        const base64 = await convertToBase64(file);
        setFormData({...formData, dpi: base64});
        setDpiFileName(file.name);
        setErrors({...errors, dpi: ''});
      } catch (error) {
        setErrors({...errors, dpi: 'Error al procesar el PDF'});
      }
    }
  };

  const validateForm = () => {
    const newErrors = {};
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d]{8,}$/;

    if (!formData.nombre.trim()) newErrors.nombre = 'Nombre es requerido';
    if (!formData.apellido.trim()) newErrors.apellido = 'Apellidos son requeridos';
    if (!formData.cui.trim()) newErrors.cui = 'CUI es requerido';
    if (!formData.genero) newErrors.genero = 'Género es requerido';
    if (!formData.direccion.trim()) newErrors.direccion = 'Dirección es requerida';
    if (!formData.telefono.trim()) newErrors.telefono = 'Teléfono es requerido';
    if (!formData.fechaNacimiento) newErrors.fechaNacimiento = 'Fecha de nacimiento es requerida';
    if (!formData.foto) newErrors.foto = 'Foto de perfil es requerida';
    if (!formData.dpi) newErrors.dpi = 'DPI es requerido';
    
    if (!formData.correo.trim()) {
      newErrors.correo = 'Email es requerido';
    } else if (!/\S+@\S+\.\S+/.test(formData.correo)) {
      newErrors.correo = 'Email no válido';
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsLoading(true);
    setErrors({});
    
    try {
      // Preparar datos para enviar
      const dataToSend = {
        nombre: formData.nombre,
        apellido: formData.apellido,
        cui: formData.cui,
        genero: formData.genero,
        direccion: formData.direccion,
        telefono: formData.telefono,
        fechaNacimiento: formData.fechaNacimiento,
        correo: formData.correo,
        passw: formData.password,  // El backend espera 'passw'
        foto: formData.foto,       // Base64
        dpi: formData.dpi,         // Base64
        estado_correo: formData.estado_correo
      };
      
      const response = await usuarioApi.registrar(dataToSend);
      setSuccess(true);
      setTimeout(() => navigate('/loginusr'), 3000);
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

                {errors.general && (
                  <Alert variant="danger" className="mb-4">
                    <strong>Error:</strong> {errors.general}
                  </Alert>
                )}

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
                            disabled={isLoading}
                          />
                          <Form.Control.Feedback type="invalid">
                            {errors.nombre}
                          </Form.Control.Feedback>
                        </FloatingLabel>
                      </Col>
                      <Col md={6} className="mb-3">
                        <FloatingLabel controlId="apellido" label="Apellido*" className="mb-3">
                          <Form.Control
                            type="text"
                            name="apellido"
                            placeholder="Apellido"
                            value={formData.apellido}
                            onChange={handleChange}
                            isInvalid={!!errors.apellido}
                            className="border-2"
                            disabled={isLoading}
                          />
                          <Form.Control.Feedback type="invalid">
                            {errors.apellido}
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
                            disabled={isLoading}
                          />
                          <Form.Control.Feedback type="invalid">
                            {errors.cui}
                          </Form.Control.Feedback>
                        </FloatingLabel>
                      </Col>
                      <Col md={6} className="mb-3">
                        <FloatingLabel controlId="genero" label="Género*">
                          <Form.Select
                            name="genero"
                            value={formData.genero}
                            onChange={handleChange}
                            isInvalid={!!errors.genero}
                            className="border-2"
                            disabled={isLoading}
                          >
                            <option value="">Seleccionar...</option>
                            <option value="hombre">Hombre</option>
                            <option value="mujer">Mujer</option>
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
                        disabled={isLoading}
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
                            disabled={isLoading}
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
                            disabled={isLoading}
                          />
                          <Form.Control.Feedback type="invalid">
                            {errors.fechaNacimiento}
                          </Form.Control.Feedback>
                        </FloatingLabel>
                      </Col>
                    </Row>
                  </div>

                  {/* Sección de documentos */}
                  <div className="mb-4">
                    <h5 className="mb-3 text-success">
                      <FaIdCard className="me-2" />
                      Documentos
                    </h5>

                    <Row>
                      <Col md={6} className="mb-3">
                        <Form.Group>
                          <Form.Label className="fw-semibold">
                            <FaCamera className="me-2" />
                            Foto de Perfil*
                          </Form.Label>
                          <div className="d-flex flex-column align-items-center">
                            {fotoPreview && (
                              <div className="mb-3">
                                <img 
                                  src={fotoPreview} 
                                  alt="Preview" 
                                  className="rounded-circle border"
                                  style={{ width: '100px', height: '100px', objectFit: 'cover' }}
                                />
                              </div>
                            )}
                            <Form.Control
                              type="file"
                              accept="image/*"
                              onChange={handleFotoChange}
                              isInvalid={!!errors.foto}
                              className="border-2"
                              disabled={isLoading}
                            />
                            <Form.Text className="text-muted small">
                              Formato: JPG, PNG, GIF. Máximo 5MB
                            </Form.Text>
                            <Form.Control.Feedback type="invalid">
                              {errors.foto}
                            </Form.Control.Feedback>
                          </div>
                        </Form.Group>
                      </Col>
                      
                      <Col md={6} className="mb-3">
                        <Form.Group>
                          <Form.Label className="fw-semibold">
                            <FaFilePdf className="me-2" />
                            DPI (PDF)*
                          </Form.Label>
                          <div className="d-flex flex-column">
                            {dpiFileName && (
                              <div className="mb-2">
                                <Alert variant="info" className="py-2">
                                  <FaFilePdf className="me-2" />
                                  {dpiFileName}
                                </Alert>
                              </div>
                            )}
                            <Form.Control
                              type="file"
                              accept=".pdf"
                              onChange={handleDpiChange}
                              isInvalid={!!errors.dpi}
                              className="border-2"
                              disabled={isLoading}
                            />
                            <Form.Text className="text-muted small">
                              Solo archivos PDF. Máximo 10MB
                            </Form.Text>
                            <Form.Control.Feedback type="invalid">
                              {errors.dpi}
                            </Form.Control.Feedback>
                          </div>
                        </Form.Group>
                      </Col>
                    </Row>
                  </div>

                  {/* Sección de credenciales */}
                  <div className="mb-4">
                    <h5 className="mb-3 text-success">
                      <FaLock className="me-2" />
                      Credenciales de Acceso
                    </h5>

                    <FloatingLabel controlId="correo" label="Correo electrónico*" className="mb-3"> 
                      <Form.Control
                        type="email"
                        name="correo"  
                        placeholder="Correo electrónico"
                        value={formData.correo}
                        onChange={handleChange}
                        isInvalid={!!errors.correo} 
                        className="border-2"
                        disabled={isLoading}
                      />
                      <Form.Control.Feedback type="invalid">
                        {errors.correo}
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
                      variant="success" 
                      type="submit" 
                      size="lg" 
                      className="py-2 fw-bold"
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <>
                          <Spinner animation="border" size="sm" className="me-2" />
                          Registrando...
                        </>
                      ) : (
                        <>
                          <FaUpload className="me-2" />
                          Registrar Usuario
                        </>
                      )}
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