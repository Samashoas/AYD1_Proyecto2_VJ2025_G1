import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Form, Button, Alert, Container } from 'react-bootstrap';
import { Envelope, Lock, PersonCheck } from 'react-bootstrap-icons';
import { usuarioApi } from '../../services/usrApi';
import VerificacionCorreoModal from '../inicio/usrModalVerifymail';

const LoginUsuario = ({ rol, setRol }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showVerificacionModal, setShowVerificacionModal] = useState(false);
  const [datosUsuario, setDatosUsuario] = useState(null);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const data = await usuarioApi.login(email, password);
      if (data.verificacion && !data.verificacion.correo_verificado) {
        setDatosUsuario(data);
        setShowVerificacionModal(true);
      } else {
        localStorage.setItem('usuario_token', data.access_token);
        localStorage.setItem('usuario_data', JSON.stringify(data.user_data));
        setRol('user');
        navigate('/usuario/usr');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerificacionExitosa = () => {
    if (datosUsuario) {
      localStorage.setItem('usuario_token', datosUsuario.access_token);
      localStorage.setItem('usuario_data', JSON.stringify(datosUsuario.user_data));
      setRol('user');
      navigate('/usuario/usr');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Container className="flex-grow-1 d-flex align-items-center justify-content-center py-5">
        <div className="card shadow-sm" style={{ width: '100%', maxWidth: '400px' }}>
          <div className="card-body p-4">
            <h2 className="text-center mb-4">
              <PersonCheck size={28} className="me-2 text-success" />
              Inicio de Sesión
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
                    placeholder="usuario@ejemplo.com"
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
                variant="success" 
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
                    <PersonCheck className="me-2" />
                    Ingresar
                  </>
                )}
              </Button>
              <div className="text-center mt-3">
                <span className="text-muted">¿No recuerdas tu contraseña? </span>
                <Link 
                  to="/usuario/recuperar-password" 
                  className="text-warning text-decoration-none fw-semibold"
                >
                  Recupera tu contraseña
                </Link>
              </div>
              <div className="text-center mt-3">
                <span className="text-muted">¿No tienes cuenta? </span>
                <Link 
                  to="/usuario/registerusr" 
                  className="text-success text-decoration-none fw-semibold"
                >
                  Regístrate aquí
                </Link>
              </div>
            </Form>
          </div>
        </div>
      </Container>

      <VerificacionCorreoModal 
        show={showVerificacionModal}
        onHide={() => setShowVerificacionModal(false)}
        correoUsuario={datosUsuario?.user_data?.correo || email}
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

export default LoginUsuario;