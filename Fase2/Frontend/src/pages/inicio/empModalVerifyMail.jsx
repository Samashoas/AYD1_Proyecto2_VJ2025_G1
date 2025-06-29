import React, { useState } from 'react';
import { Modal, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { Building, Shield } from 'react-bootstrap-icons';
import { authEmpresaApi } from '../../services/empresaApi';

const VerificacionCorreoEmpresaModal = ({ show, onHide, correoEmpresa, nombreEmpresa, onVerificacionExitosa }) => {
  const [token, setToken] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isReenviarLoading, setIsReenviarLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleVerificar = async (e) => {
    e.preventDefault();
    
    if (!token.trim()) {
      setError('Ingresa el código de verificación');
      return;
    }

    if (token.length !== 6) {
      setError('El código debe tener 6 dígitos');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      await authEmpresaApi.verificarCorreo(correoEmpresa, token);
      setSuccess(true);
      
      setTimeout(() => {
        onVerificacionExitosa();
        handleClose();
      }, 2000);
      
    } catch (err) {
      setError(err.message || 'Código inválido o expirado');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReenviarCodigo = async () => {
    setIsReenviarLoading(true);
    setError('');

    try {
      await authEmpresaApi.reenviarTokenVerificacion(correoEmpresa);
      setError(''); // Limpiar errores
      // Mostrar mensaje de éxito temporal
      setError('¡Nuevo código enviado! Revisa tu correo empresarial.');
      setTimeout(() => setError(''), 3000);
    } catch (err) {
      setError(err.message || 'Error al reenviar código');
    } finally {
      setIsReenviarLoading(false);
    }
  };

  const handleClose = () => {
    setToken('');
    setError('');
    setSuccess(false);
    onHide();
  };

  if (success) {
    return (
      <Modal show={show} onHide={handleClose} centered backdrop="static">
        <Modal.Body className="text-center p-4">
          <div className="mb-4">
            <Shield size={64} className="text-success mb-3" />
            <h3 className="text-success">¡Correo empresarial verificado!</h3>
            <p className="text-muted mb-0">
              La cuenta de <strong>{nombreEmpresa}</strong> ha sido verificada exitosamente
            </p>
          </div>
          
          <div className="d-flex justify-content-center">
            <Spinner animation="border" size="sm" className="me-2" />
            <span>Completando verificación...</span>
          </div>
        </Modal.Body>
      </Modal>
    );
  }

  return (
    <Modal show={show} onHide={handleClose} centered backdrop="static">
      <Modal.Header>
        <Modal.Title className="d-flex align-items-center">
          <Building className="me-2 text-warning" />
          Verificar Correo Empresarial
        </Modal.Title>
      </Modal.Header>
      
      <Modal.Body>
        <div className="mb-4">
          <Alert variant="warning" className="mb-3">
            <strong>¡Importante!</strong> Para acceder a todas las funcionalidades empresariales, necesitas verificar tu correo electrónico.
          </Alert>
          
          <p className="text-muted">
            Hemos enviado un código de verificación de 6 dígitos al correo empresarial:
            <br />
            <strong>{correoEmpresa}</strong>
            <br />
            <small className="text-info">Empresa: {nombreEmpresa}</small>
          </p>
        </div>
        
        {error && (
          <Alert variant={error.includes('enviado') ? 'success' : 'danger'} className="mb-3">
            {error}
          </Alert>
        )}

        <Form onSubmit={handleVerificar}>
          <Form.Group className="mb-4">
            <Form.Label>Código de Verificación Empresarial</Form.Label>
            <Form.Control
              type="text"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="123456"
              maxLength={6}
              className="text-center fs-4 py-3"
              disabled={isLoading}
              autoFocus
            />
            <Form.Text className="text-muted">
              Ingresa el código de 6 dígitos que recibiste en tu correo empresarial
            </Form.Text>
          </Form.Group>

          <div className="d-grid gap-2">
            <Button 
              variant="warning" 
              type="submit" 
              disabled={isLoading || token.length !== 6}
              className="py-2"
            >
              {isLoading ? (
                <>
                  <Spinner size="sm" className="me-2" />
                  Verificando...
                </>
              ) : (
                <>
                  <Shield className="me-2" />
                  Verificar Código Empresarial
                </>
              )}
            </Button>

            <Button 
              variant="outline-secondary" 
              onClick={handleReenviarCodigo}
              disabled={isReenviarLoading}
            >
              {isReenviarLoading ? (
                <>
                  <Spinner size="sm" className="me-2" />
                  Reenviando...
                </>
              ) : (
                <>
                  <Building className="me-2" />
                  Reenviar código
                </>
              )}
            </Button>
          </div>
        </Form>
      </Modal.Body>
      
      <Modal.Footer className="border-0 pt-0">
        <small className="text-muted w-100 text-center">
          <strong>¿No encuentras el correo?</strong> Revisa tu carpeta de spam o correo no deseado.
          <br />
          El código expira en 24 horas.
        </small>
      </Modal.Footer>
    </Modal>
  );
};

export default VerificacionCorreoEmpresaModal;