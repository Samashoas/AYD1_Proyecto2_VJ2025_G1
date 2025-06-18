import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Form, Button, Alert, Container } from 'react-bootstrap';
import { Envelope, Lock, PersonCheck } from 'react-bootstrap-icons';

const LoginUsuario = ({ rol, setRol }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsLoading(true);

    // ************************************************
    // VALIDACIÓN LOCAL TEMPORAL (ELIMINAR EN PRODUCCIÓN)
    // Solo para pruebas de desarrollo
    // ************************************************
    if (email === '1@gmail.com' && password === '123') {
      setRol('user');
      setTimeout(() => {
        setIsLoading(false);
        navigate('/usuario/usr');
      }, 1000);
      return;
    }
    
    setTimeout(() => {
      setIsLoading(false);
      setError('Credenciales incorrectas');
    }, 1000);

    // ************************************************
    // CÓDIGO PARA PRODUCCIÓN (CON API REAL):
    /*
    try {
      const response = await fetch('URL_DEL_BACKEND/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setRol('user');
        localStorage.setItem('token', data.token);
        navigate('/usuario/usr');
      } else {
        setError(data.message || 'Error en autenticación');
      }
    } catch (err) {
      setError('Error de conexión con el servidor');
    } finally {
      setIsLoading(false);
    }
    */
    // ************************************************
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

      <footer className="bg-dark text-white text-center py-3 mt-auto">
        <Container>
          <p className="mb-0">© {new Date().getFullYear()} TechTrabajo - Todos los derechos reservados</p>
        </Container>
      </footer>
    </div>
  );
};

export default LoginUsuario;