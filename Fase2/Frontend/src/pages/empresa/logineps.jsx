import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Form, Button, Alert, Container } from 'react-bootstrap';
import { Envelope, Lock, Building } from 'react-bootstrap-icons';
import { empresaAuth } from '../../services/empresaApi';
import VerificacionCorreoEmpresaModal from '../inicio/empModalVerifyMail';

const LoginEmpresa = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showVerificacionModal, setShowVerificacionModal] = useState(false);
  const [datosEmpresa, setDatosEmpresa] = useState(null);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const data = await empresaAuth.login(email, password);
      
      // Verificar si necesita verificación de correo
      if (data.verificacion && !data.verificacion.correo_verificado) {
        // Guardar datos temporalmente y mostrar modal
        setDatosEmpresa(data);
        setShowVerificacionModal(true);
      } else {
        // Login normal - correo ya verificado
        localStorage.setItem('empresa_token', data.access_token);
        localStorage.setItem('empresa_data', JSON.stringify(data.empresa_data));
        navigate('/empresa/eps');
      }
    } catch (err) {
      setError(err.message || 'Error al iniciar sesión');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerificacionExitosa = () => {
    // Una vez verificado, proceder con el login normal
    if (datosEmpresa) {
      localStorage.setItem('empresa_token', datosEmpresa.access_token);
      localStorage.setItem('empresa_data', JSON.stringify(datosEmpresa.empresa_data));
      navigate('/empresa/eps');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Container className="flex-grow-1 d-flex align-items-center justify-content-center py-5">
        <div className="card shadow-sm" style={{ width: '100%', maxWidth: '400px' }}>
          <div className="card-body p-4">
            <h2 className="text-center mb-4">
              <Building size={28} className="me-2 text-warning" />
              Acceso Empresarial
            </h2>
            
            {error && <Alert variant="danger" className="text-center">{error}</Alert>}
            
            <Form onSubmit={handleSubmit}>
              <Form.Group className="mb-3">
                <Form.Label>Correo Electrónico</Form.Label>
                <div className="input-group">
                  <span className="input-group-text">
                    <Envelope />
                  </span>
                  <Form.Control
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="empresa@ejemplo.com"
                    required
                  />
                </div>
              </Form.Group>

              <Form.Group className="mb-4">
                <Form.Label>Contraseña</Form.Label>
                <div className="input-group">
                  <span className="input-group-text">
                    <Lock />
                  </span>
                  <Form.Control
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                  />
                </div>
              </Form.Group>

              <Button 
                variant="warning" 
                type="submit" 
                className="w-100 py-2"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <span 
                      className="spinner-border spinner-border-sm me-2" 
                      role="status" 
                      aria-hidden="true"
                    ></span>
                    Verificando...
                  </>
                ) : (
                  <>
                    <Building className="me-2" />
                    Ingresar
                  </>
                )}
              </Button>

              {/* Nueva sección para recuperar contraseña */}
              <div className="text-center mt-3">
                <span className="text-muted">¿No recuerdas tu contraseña? </span>
                <Link 
                  to="/empresa/recuperar-password" 
                  className="text-warning text-decoration-none fw-semibold"
                >
                  Recupera tu contraseña
                </Link>
              </div>

              <div className="text-center mt-3">
                <span className="text-muted">¿No tienes cuenta? </span>
                <Link 
                  to="/empresa/registereps" 
                  className="text-warning text-decoration-none fw-semibold"
                >
                  Regístrate aquí
                </Link>
              </div>
            </Form>
          </div>
        </div>
      </Container>

      {/* Modal de verificación de correo */}
      <VerificacionCorreoEmpresaModal 
        show={showVerificacionModal}
        onHide={() => setShowVerificacionModal(false)}
        correoEmpresa={datosEmpresa?.empresa_data?.correo || email}
        nombreEmpresa={datosEmpresa?.empresa_data?.nombre || 'Tu empresa'}
        onVerificacionExitosa={handleVerificacionExitosa}
      />

      <footer className="bg-dark text-white text-center py-3 mt-auto">
        <Container>
          <p className="mb-0">© {new Date().getFullYear()} TechTrabajo - Todos los derechos reservados</p>
        </Container>
      </footer>
    </div>
  );
};

export default LoginEmpresa;