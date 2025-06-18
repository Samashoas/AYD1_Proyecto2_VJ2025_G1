import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Form, Button, Alert } from 'react-bootstrap';
import { Lock, Envelope } from 'react-bootstrap-icons';

const LoginAdmin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Credenciales predeterminadas (deberían estar en variables de entorno en producción)
  const ADMIN_CREDENTIALS = {
    email: 'a@gmail.com',
    password: '123' // Contraseña diferente a la del archivo
  };

  const handleSubmit = (e) => {
    e.preventDefault();
   
    if (email === ADMIN_CREDENTIALS.email && password === ADMIN_CREDENTIALS.password) {
      navigate('/admin/hash'); // Redirige a segunda autenticación
    } else {
      setError('Credenciales incorrectas');
      setTimeout(() => setError(''), 3000);
    }
  };

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-4">
          <div className="card shadow">
            <div className="card-body p-4">
              <h2 className="text-center mb-4">
                <Lock size={28} className="me-2" />
                Admin Login
              </h2>
              
              {error && <Alert variant="danger" className="text-center">{error}</Alert>}
              
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label>Email</Form.Label>
                  <div className="input-group">
                    <span className="input-group-text">
                      <Envelope />
                    </span>
                    <Form.Control
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@ayd1.com"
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
                      placeholder="********"
                      required
                    />
                  </div>
                </Form.Group>
                
                <Button variant="primary" type="submit" className="w-100">
                  Continuar
                </Button>
              </Form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
// npm install crypto-js react-bootstrap react-bootstrap-icons
export default LoginAdmin;