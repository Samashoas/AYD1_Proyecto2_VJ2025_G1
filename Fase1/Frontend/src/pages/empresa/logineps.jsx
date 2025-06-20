import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Form, Button, Alert, Container } from 'react-bootstrap';
import { Envelope, Lock, Building } from 'react-bootstrap-icons';

const LoginEmpresa = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    // ************************************************
    // IMPLEMENTACIÓN PARA DESARROLLO (SIMULACIÓN)
    // ************************************************
    if (process.env.NODE_ENV === 'development') {
      if (email === 'e@gmail.com' && password === '123') {
        // Datos simulados de empresa para desarrollo
        const empresaData = {
          nombre: "TechCorp Guatemala Desde Login ",
          id: 1,
          email: "e@gmail.com",
        };
        
        // Opción 1: Pasar por estado de navegación (recomendado para SPA)
        navigate('/empresa/eps', { state: { empresaData } });
        
        // Opción 2: Guardar en localStorage (persistente)
        localStorage.setItem('empresaData', JSON.stringify(empresaData));
        
        return;
      } else {
        setError('Credenciales incorrectas (dev: e@gmail.com / 123)');
        setIsLoading(false);
        return;
      }
    }

    // ************************************************
    // IMPLEMENTACIÓN PARA PRODUCCIÓN (CON API REAL)
    // ************************************************
    try {
      const response = await fetch('https://api.tuapp.com/empresas/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Error en la autenticación');
      }

      // Guardar token de autenticación si es necesario
      if (data.token) {
        localStorage.setItem('authToken', data.token);
      }

      // Guardar datos de la empresa
      const empresaData = {
        nombre: data.empresa.nombre,
        id: data.empresa.id,
        email: data.empresa.email,
        // otros campos que devuelva la API
      };

      // Opción 1: Pasar datos por estado de navegación
      navigate('/empresa/eps', { state: { empresaData } });

      // Opción 2: Guardar en localStorage (persistente)
      localStorage.setItem('empresaData', JSON.stringify(empresaData));

      // Opción 3: Guardar en sessionStorage (solo para la sesión actual)
      sessionStorage.setItem('empresaData', JSON.stringify(empresaData));

    } catch (err) {
      setError(err.message || 'Error al iniciar sesión');
      console.error('Error en login:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Container className="flex-grow-1 d-flex align-items-center justify-content-center py-5">
        <div className="card shadow-sm" style={{ width: '100%', maxWidth: '400px' }}>
          <div className="card-body p-4">
            <h2 className="text-center mb-4">
              <Building size={28} className="me-2 text-warning" />
              Inicio de Sesión Empresa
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

      <footer className="bg-dark text-white text-center py-3 mt-auto">
        <Container>
          <p className="mb-0">© {new Date().getFullYear()} TechTrabajo - Todos los derechos reservados</p>
        </Container>
      </footer>
    </div>
  );
};

export default LoginEmpresa;