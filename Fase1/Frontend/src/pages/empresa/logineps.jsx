import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Form, Button, Alert } from 'react-bootstrap';

const LoginEmpresa = () => {
  const [rut, setRut] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    // Validación básica
    if (rut === '12345678-9' && password === 'empresa123') {
      navigate('/empresa/dashboard'); // Redirige al dashboard de la empresa
    } else {
      setError('Credenciales incorrectas');
    }
  };

  return (
    <div className="container mt-5">
      <h2 className="text-center mb-4">Login Empresa</h2>
      {error && <Alert variant="danger">{error}</Alert>}
      <Form onSubmit={handleSubmit} className="col-md-6 mx-auto">
        <Form.Group className="mb-3">
          <Form.Label>RUT Empresa</Form.Label>
          <Form.Control
            type="text"
            value={rut}
            onChange={(e) => setRut(e.target.value)}
            placeholder="12345678-9"
          />
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label>Contraseña</Form.Label>
          <Form.Control
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="********"
          />
        </Form.Group>
        <Button variant="warning" type="submit" className="w-100">
          Ingresar
        </Button>
      </Form>
    </div>
  );
};

export default LoginEmpresa;