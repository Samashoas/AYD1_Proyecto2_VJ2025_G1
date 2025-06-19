import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Form, Button, Alert, Container } from 'react-bootstrap';
import { Lock, Envelope, ShieldLock } from 'react-bootstrap-icons';

const LoginAdmin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const ADMIN_CREDENTIALS = {
    email: 'a@gmail.com',
    password: '123'
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsLoading(true);

    if (email === ADMIN_CREDENTIALS.email && password === ADMIN_CREDENTIALS.password) {
      setTimeout(() => {
        setIsLoading(false);
        navigate('/admin/hash');
      }, 1000);
    } else {
      setTimeout(() => {
        setIsLoading(false);
        setError('Credenciales incorrectas');
      }, 1000);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Container className="flex-grow-1 d-flex align-items-center justify-content-center py-5">
        <div className="card shadow-sm" style={{ width: '100%', maxWidth: '400px' }}>
          <div className="card-body p-4">
            <h2 className="text-center mb-4">
              <ShieldLock size={28} className="me-2 text-danger" />
              Acceso Administrador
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
                    placeholder="admin@ejemplo.com"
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
                variant="danger" 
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
                    <ShieldLock className="me-2" />
                    Continuar
                  </>
                )}
              </Button>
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

export default LoginAdmin;