import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Form, Button, Alert, Container } from 'react-bootstrap';
import { Link } from 'react-router-dom';


const LoginUsuario = ({ rol, setRol }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // ************************************************
    // VALIDACIÓN LOCAL TEMPORAL (ELIMINAR EN PRODUCCIÓN)
    // Solo para pruebas de desarrollo
    // ************************************************
    if (email === '1@gmail.com' && password === '123') {
      setRol('user');
      navigate('/usuario/usr');
      return;
    }
    setError('Credenciales incorrectas');

    // ************************************************
    // AQUÍ IRÍA LA CONEXIÓN CON LA API/BASE DE DATOS
    // 
    // 1. Realizar petición al backend para autenticar
    // 2. Recibir token/respuesta
    // 3. Manejar errores (credenciales incorrectas, etc.)
    // 4. Redirigir a /usuario/usr si es exitoso
    // 
    // Ejemplo básico (descomentar cuando se implemente):
    //
    // try {
    //   const response = await fetch('URL_DEL_BACKEND/login', {
    //     method: 'POST',
    //     headers: { 'Content-Type': 'application/json' },
    //     body: JSON.stringify({ email, password })
    //   });
    //   const data = await response.json();
    //   if (response.ok) {
    //     setRol('user');
    //     localStorage.setItem('token', data.token);
    //     navigate('/usuario/usr');
    //   } else {
    //     setError(data.message || 'Error en autenticación');
    //   }
    // } catch (err) {
    //   setError('Error de conexión con el servidor');
    // }
    // ************************************************
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Container className="flex-grow-1 d-flex align-items-center justify-content-center">
        <div className="w-100" style={{ maxWidth: '400px' }}>
          <h2 className="text-center mb-4">Login Usuario</h2>
          {error && <Alert variant="danger">{error}</Alert>}
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="usuario@example.com"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Contraseña</Form.Label>
              <Form.Control
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="********"
                required
              />
            </Form.Group>

            <Button variant="success" type="submit" className="w-100">
              Ingresar
            </Button>
            <div className="text-center">
              <span>¿No tienes cuenta? </span>
              <Link to="/usuario/registerusr" className="text-decoration-none">
                Regístrate aquí
              </Link>
            </div>
          </Form>
        </div>
      </Container>

      <footer className="bg-dark text-white text-center py-3 mt-auto">
        <Container>
          <p className="mb-0">© {new Date().getFullYear()} TechTrabajo</p>
        </Container>
      </footer>
    </div>
  );
};

export default LoginUsuario;