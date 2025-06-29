import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Form, Button, Alert, Container, Card, Spinner } from 'react-bootstrap';
import { Building, Shield, ArrowLeft } from 'react-bootstrap-icons';
import { authEmpresaApi } from '../../services/empresaApi';

const RecuperarPasswordEmpresa = () => {
  const [correo, setCorreo] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!correo.trim()) {
      setError('El correo electrónico es requerido');
      return;
    }

    if (!/\S+@\S+\.\S+/.test(correo)) {
      setError('Ingresa un correo electrónico válido');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      await authEmpresaApi.solicitarRecuperacionPassword(correo);
      setSuccess(true);
      
      // Redirigir después de 3 segundos
      setTimeout(() => {
        navigate('/empresa/cambiar-password', { 
          state: { correo: correo } 
        });
      }, 3000);
      
    } catch (err) {
      setError(err.message || 'Error al solicitar recuperación de contraseña');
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
                <Shield size={48} className="text-success mb-3" />
                <h3 className="text-success">¡Código enviado!</h3>
              </div>
              
              <Alert variant="success" className="mb-4">
                <h5>Revisa tu correo electrónico empresarial</h5>
                <p className="mb-0">
                  Hemos enviado un código de recuperación a <strong>{correo}</strong>
                </p>
              </Alert>
              
              <div className="mb-4">
                <p className="text-muted">
                  <strong>¿No recibiste el código?</strong>
                  <br />
                  • Revisa tu carpeta de spam
                  <br />
                  • El código expira en 1 hora
                  <br />
                  • Puedes solicitar otro código si es necesario
                </p>
              </div>
              
              <p className="text-info">
                <Spinner size="sm" className="me-2" />
                Redirigiendo automáticamente...
              </p>
              
              <Button 
                variant="outline-warning" 
                onClick={() => navigate('/empresa/cambiar-password', { state: { correo } })}
                className="me-2"
              >
                Continuar ahora
              </Button>
              
              <Link to="/logineps" className="btn btn-outline-secondary">
                Volver al login
              </Link>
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
        <Card className="shadow-sm" style={{ width: '100%', maxWidth: '450px' }}>
          <Card.Body className="p-4">
            <div className="text-center mb-4">
              <Building size={48} className="text-warning mb-3" />
              <h2 className="fw-bold">Recuperar Contraseña Empresarial</h2>
              <p className="text-muted">
                Ingresa el correo electrónico de tu empresa y te enviaremos un código para restablecer tu contraseña
              </p>
            </div>
            
            {error && (
              <Alert variant="danger" className="mb-4">
                {error}
              </Alert>
            )}

            <Form onSubmit={handleSubmit}>
              <Form.Group className="mb-4">
                <Form.Label>Correo Electrónico Empresarial</Form.Label>
                <div className="input-group">
                  <span className="input-group-text">
                    <Building />
                  </span>
                  <Form.Control
                    type="email"
                    value={correo}
                    onChange={(e) => setCorreo(e.target.value)}
                    placeholder="empresa@ejemplo.com"
                    required
                    disabled={isLoading}
                  />
                </div>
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
                    Enviando código...
                  </>
                ) : (
                  <>
                    <Building className="me-2" />
                    Enviar código de recuperación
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

export default RecuperarPasswordEmpresa;