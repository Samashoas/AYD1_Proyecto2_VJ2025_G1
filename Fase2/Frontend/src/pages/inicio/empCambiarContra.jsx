import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Form, Button, Alert, Container, Card, Spinner, InputGroup } from 'react-bootstrap';
import { Building, Key, Eye, EyeSlash, CheckCircle, ArrowLeft } from 'react-bootstrap-icons';
import { authEmpresaApi } from '../../services/empresaApi';

const CambiarPasswordEmpresa = () => {
  const [formData, setFormData] = useState({
    correo: '',
    token: '',
    nueva_password: '',
    confirmar_password: ''
  });
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Si viene del estado de navegación, prellenar el correo
    if (location.state?.correo) {
      setFormData(prev => ({
        ...prev,
        correo: location.state.correo
      }));
    }
  }, [location.state]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Limpiar error específico cuando el usuario empiece a escribir
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.correo.trim()) {
      newErrors.correo = 'El correo es requerido';
    } else if (!/\S+@\S+\.\S+/.test(formData.correo)) {
      newErrors.correo = 'Ingresa un correo válido';
    }

    if (!formData.token.trim()) {
      newErrors.token = 'El código de recuperación es requerido';
    } else if (formData.token.length !== 6) {
      newErrors.token = 'El código debe tener 6 dígitos';
    }

    if (!formData.nueva_password) {
      newErrors.nueva_password = 'La nueva contraseña es requerida';
    } else if (formData.nueva_password.length < 8) {
      newErrors.nueva_password = 'La contraseña debe tener al menos 8 caracteres';
    }

    if (!formData.confirmar_password) {
      newErrors.confirmar_password = 'Confirma tu nueva contraseña';
    } else if (formData.nueva_password !== formData.confirmar_password) {
      newErrors.confirmar_password = 'Las contraseñas no coinciden';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsLoading(true);

    try {
      await authEmpresaApi.cambiarPasswordConToken(formData);
      setSuccess(true);
      
      // Redirigir al login después de 3 segundos
      setTimeout(() => {
        navigate('/logineps');
      }, 3000);
      
    } catch (err) {
      setErrors({ 
        general: err.message || 'Error al cambiar la contraseña' 
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Container className="flex-grow-1 d-flex align-items-center justify-content-center py-5">
          <Card className="shadow-sm" style={{ width: '100%', maxWidth: '500px' }}>
            <Card.Body className="p-4 text-center">
              <div className="mb-4">
                <CheckCircle size={64} className="text-success mb-3" />
                <h3 className="text-success">¡Contraseña empresarial actualizada!</h3>
              </div>
              
              <Alert variant="success" className="mb-4">
                <h5>Cambio exitoso</h5>
                <p className="mb-0">
                  La contraseña de tu empresa ha sido actualizada correctamente. Ahora puedes iniciar sesión con tu nueva contraseña.
                </p>
              </Alert>
              
              <p className="text-info mb-4">
                <Spinner size="sm" className="me-2" />
                Redirigiendo al login empresarial automáticamente...
              </p>
              
              <Button 
                variant="warning" 
                onClick={() => navigate('/logineps')}
                className="me-2"
              >
                Ir al login ahora
              </Button>
            </Card.Body>
          </Card>
        </Container>
        
        <footer className="bg-dark text-white text-center py-3 mt-auto">
          <Container>
            <p className="mb-0">© {new Date().getFullYear()} TechTrabajo - Todos los derechos reservados</p>
          </Container>
        </footer>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Container className="flex-grow-1 d-flex align-items-center justify-content-center py-5">
        <Card className="shadow-sm" style={{ width: '100%', maxWidth: '500px' }}>
          <Card.Body className="p-4">
            <div className="text-center mb-4">
              <Key size={48} className="text-warning mb-3" />
              <h2 className="fw-bold">Nueva Contraseña Empresarial</h2>
              <p className="text-muted">
                Ingresa el código que recibiste por correo y tu nueva contraseña empresarial
              </p>
            </div>
            
            {errors.general && (
              <Alert variant="danger" className="mb-4">
                {errors.general}
              </Alert>
            )}

            <Form onSubmit={handleSubmit}>
              <Form.Group className="mb-3">
                <Form.Label>Correo Electrónico Empresarial</Form.Label>
                <Form.Control
                  type="email"
                  name="correo"
                  value={formData.correo}
                  onChange={handleChange}
                  placeholder="empresa@ejemplo.com"
                  isInvalid={!!errors.correo}
                  disabled={isLoading}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.correo}
                </Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Código de Recuperación</Form.Label>
                <Form.Control
                  type="text"
                  name="token"
                  value={formData.token}
                  onChange={handleChange}
                  placeholder="123456"
                  maxLength={6}
                  isInvalid={!!errors.token}
                  disabled={isLoading}
                />
                <Form.Text className="text-muted">
                  Código de 6 dígitos enviado a tu correo empresarial
                </Form.Text>
                <Form.Control.Feedback type="invalid">
                  {errors.token}
                </Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Nueva Contraseña</Form.Label>
                <InputGroup>
                  <Form.Control
                    type={showPassword ? "text" : "password"}
                    name="nueva_password"
                    value={formData.nueva_password}
                    onChange={handleChange}
                    placeholder="Nueva contraseña"
                    isInvalid={!!errors.nueva_password}
                    disabled={isLoading}
                  />
                  <Button 
                    variant="outline-secondary"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={isLoading}
                  >
                    {showPassword ? <EyeSlash /> : <Eye />}
                  </Button>
                </InputGroup>
                <Form.Text className="text-muted">
                  Mínimo 8 caracteres
                </Form.Text>
                <Form.Control.Feedback type="invalid">
                  {errors.nueva_password}
                </Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-4">
                <Form.Label>Confirmar Nueva Contraseña</Form.Label>
                <InputGroup>
                  <Form.Control
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmar_password"
                    value={formData.confirmar_password}
                    onChange={handleChange}
                    placeholder="Confirmar nueva contraseña"
                    isInvalid={!!errors.confirmar_password}
                    disabled={isLoading}
                  />
                  <Button 
                    variant="outline-secondary"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    disabled={isLoading}
                  >
                    {showConfirmPassword ? <EyeSlash /> : <Eye />}
                  </Button>
                </InputGroup>
                <Form.Control.Feedback type="invalid">
                  {errors.confirmar_password}
                </Form.Control.Feedback>
              </Form.Group>

              <Button 
                variant="warning" 
                type="submit" 
                className="w-100 py-2 mb-3"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Spinner size="sm" className="me-2" />
                    Actualizando contraseña...
                  </>
                ) : (
                  <>
                    <Building className="me-2" />
                    Actualizar contraseña empresarial
                  </>
                )}
              </Button>

              <div className="text-center">
                <Link to="/logineps" className="text-decoration-none d-flex align-items-center justify-content-center">
                  <ArrowLeft className="me-1" />
                  Volver al login empresarial
                </Link>
              </div>
            </Form>
          </Card.Body>
        </Card>
      </Container>
      
      <footer className="bg-dark text-white text-center py-3 mt-auto">
        <Container>
          <p className="mb-0">© {new Date().getFullYear()} TechTrabajo - Todos los derechos reservados</p>
        </Container>
      </footer>
    </div>
  );
};

export default CambiarPasswordEmpresa;