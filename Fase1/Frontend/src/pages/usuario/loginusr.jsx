import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Form, Button, Alert, Container } from 'react-bootstrap';
import NavBar from '../../components/NavBar';

const LoginUsuario = ({ rol, setRol }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    // Validación básica
    if (email === 'usuario@example.com' && password === 'user123') {
      navigate('/usuario/perfil'); // Redirige al perfil del usuario
    } else {
      setError('Credenciales incorrectas');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* NavBar integrada */}
      <NavBar rol={rol} setRol={setRol} />

      {/* Contenido del login */}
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
          </Form>
        </div>
      </Container>

      {/* Footer opcional */}
      <footer className="bg-dark text-white text-center py-3 mt-auto">
        <Container>
          <p className="mb-0">© {new Date().getFullYear()} TechTrabajo</p>
        </Container>
      </footer>
    </div>
  );
};

export default LoginUsuario;