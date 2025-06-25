import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Form, Button, Alert, Container, Spinner } from 'react-bootstrap';
import { FileLock, ShieldLock } from 'react-bootstrap-icons';
import { adminAuth } from '../../services/adminApi';

const Authen = () => {
  const [file, setFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [tempToken, setTempToken] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    // Verificar si hay token temporal
    const token = localStorage.getItem('admin_temp_token');
    if (!token) {
      setError('Sesión expirada. Inicia sesión nuevamente.');
      setTimeout(() => navigate('/loginad'), 2000);
      return;
    }
    setTempToken(token);
  }, [navigate]);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!file) {
      setError('Por favor selecciona un archivo');
      return;
    }

    if (file.name !== 'auth.ayd1') {
      setError('El archivo debe llamarse auth.ayd1');
      return;
    }

    if (!tempToken) {
      setError('Token temporal no encontrado');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await adminAuth.loginStep2WithFile(tempToken, file);
      
      // Guardar el token final
      localStorage.setItem('admin_token', response.access_token);
      localStorage.setItem('admin_data', JSON.stringify(response.admin_data));
      
      // Limpiar token temporal
      localStorage.removeItem('admin_temp_token');
      
      // Redirigir al dashboard
      navigate('/admin/adm');
      
    } catch (err) {
      setError(err.message || 'Error al validar el archivo');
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
              <ShieldLock size={28} className="me-2 text-danger" />
              Autenticación en Dos Pasos
            </h2>
            
            <p className="text-center mb-4">
              Por favor sube el archivo <strong>auth.ayd1</strong> con la contraseña encriptada
            </p>
            
            {error && <Alert variant="danger" className="text-center">{error}</Alert>}
            
            <Form onSubmit={handleSubmit}>
              <Form.Group className="mb-4">
                <Form.Label>Archivo auth.ayd1</Form.Label>
                <div className="input-group">
                  <span className="input-group-text">
                    <FileLock />
                  </span>
                  <Form.Control
                    type="file"
                    onChange={handleFileChange}
                    accept=".ayd1"
                    required
                  />
                </div>
              </Form.Group>
              
              <Button 
                variant="danger" 
                type="submit" 
                className="w-100 py-2 mb-2"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Spinner
                      as="span"
                      animation="border"
                      size="sm"
                      role="status"
                      aria-hidden="true"
                      className="me-2"
                    />
                    Validando...
                  </>
                ) : (
                  <>
                    <ShieldLock className="me-2" />
                    Verificar y Continuar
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

export default Authen;