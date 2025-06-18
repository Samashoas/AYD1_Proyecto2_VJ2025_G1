import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Form, Button, Alert, Container, Spinner } from 'react-bootstrap';
import { FileLock, ShieldLock } from 'react-bootstrap-icons';
import CryptoJS from 'crypto-js';

const Authen = () => {
  const [file, setFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Contraseña encriptada esperada (SHA-256 de "Ayd1SecurePass!")
  const EXPECTED_HASH = 'a665a45920422f9d417e4867efdc4fb8a04a1f3fff1fa07e998e86f7f7a27ae3';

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

    setIsLoading(true);

    try {
      const fileContent = await readFileContent(file);
      const hash = CryptoJS.SHA256(fileContent.trim()).toString();
      
      if (hash === EXPECTED_HASH) {
        setTimeout(() => {
          setIsLoading(false);
          navigate('/admin/adm'); // Redirige al dashboard principal
        }, 1000);
      } else {
        setTimeout(() => {
          setIsLoading(false);
          setError('Contraseña en el archivo incorrecta');
        }, 1000);
      }
    } catch (err) {
      setTimeout(() => {
        setIsLoading(false);
        setError('Error al leer el archivo');
      }, 1000);
      console.error(err);
    }
  };

  const readFileContent = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (event) => resolve(event.target.result);
      reader.onerror = (error) => reject(error);
      reader.readAsText(file);
    });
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
                className="w-100 py-2"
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