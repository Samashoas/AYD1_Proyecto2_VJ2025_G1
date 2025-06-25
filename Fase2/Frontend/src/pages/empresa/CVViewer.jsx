import React, { useState, useEffect } from 'react';
import { Modal, Button, Spinner, Alert } from 'react-bootstrap';
import { FaDownload, FaEye, FaTimes } from 'react-icons/fa';

const CVViewer = ({ show, onHide, aplicacionId, nombreCompleto, puesto, onDownload }) => {
  const [pdfUrl, setPdfUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [cvData, setCvData] = useState(null);

  // Función para convertir base64 a URL del PDF
  const base64ToPdfUrl = (base64String) => {
    try {
      // Remover prefijo si existe
      const base64Content = base64String.includes(',') 
        ? base64String.split(',')[1] 
        : base64String;
      
      // Convertir base64 a bytes
      const byteCharacters = atob(base64Content);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      
      // Crear blob y URL
      const blob = new Blob([byteArray], { type: 'application/pdf' });
      return URL.createObjectURL(blob);
    } catch (error) {
      console.error('Error convirtiendo base64 a PDF:', error);
      throw new Error('Error al procesar el PDF');
    }
  };

  // Cargar CV cuando se abre el modal
  useEffect(() => {
    if (show && aplicacionId) {
      loadCV();
    }
    
    // Limpiar URL cuando se cierra el modal
    return () => {
      if (pdfUrl) {
        URL.revokeObjectURL(pdfUrl);
      }
    };
  }, [show, aplicacionId]);

  const loadCV = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem('empresa_token');
      if (!token) {
        throw new Error('Token no encontrado');
      }

      console.log('Cargando CV para aplicación ID:', aplicacionId);

      // Importar dinámicamente la API
      const { aplicacionesEmpresaApi } = await import('../../services/empresaApi');
      const response = await aplicacionesEmpresaApi.verCV(token, aplicacionId);
      
      if (response.cv_data && response.cv_data.cv_base64) {
        setCvData(response.cv_data);
        const url = base64ToPdfUrl(response.cv_data.cv_base64);
        setPdfUrl(url);
      } else {
        throw new Error('No se pudo obtener el CV');
      }

    } catch (err) {
      console.error('Error cargando CV:', err);
      setError(err.message || 'Error al cargar el CV');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    try {
      const token = localStorage.getItem('empresa_token');
      if (!token) {
        throw new Error('Token no encontrado');
      }

      console.log('Descargando CV para aplicación ID:', aplicacionId);

      const { aplicacionesEmpresaApi } = await import('../../services/empresaApi');
      const blob = await aplicacionesEmpresaApi.descargarCV(token, aplicacionId);
      
      // Crear URL y descargar
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `CV_${nombreCompleto?.replace(/[^a-zA-Z0-9]/g, '_') || 'Aplicante'}_${aplicacionId}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      if (onDownload) {
        onDownload();
      }
    } catch (err) {
      console.error('Error descargando CV:', err);
      setError('Error al descargar el CV: ' + err.message);
    }
  };

  return (
    <Modal show={show} onHide={onHide} size="xl" centered>
      <Modal.Header closeButton>
        <Modal.Title>
          <FaEye className="me-2" />
          CV de {nombreCompleto}
          {puesto && <small className="text-muted ms-2">- {puesto}</small>}
        </Modal.Title>
      </Modal.Header>
      
      <Modal.Body style={{ height: '80vh', padding: 0 }}>
        {loading && (
          <div className="d-flex justify-content-center align-items-center h-100">
            <div className="text-center">
              <Spinner animation="border" variant="primary" />
              <p className="mt-3">Cargando CV...</p>
            </div>
          </div>
        )}
        
        {error && (
          <div className="p-4">
            <Alert variant="danger">
              <strong>Error:</strong> {error}
              <div className="mt-2">
                <Button variant="outline-danger" size="sm" onClick={loadCV}>
                  Intentar nuevamente
                </Button>
              </div>
            </Alert>
          </div>
        )}
        
        {pdfUrl && !loading && !error && (
          <iframe
            src={pdfUrl}
            width="100%"
            height="100%"
            title={`CV de ${nombreCompleto}`}
            style={{ border: 'none' }}
          />
        )}
      </Modal.Body>
      
      <Modal.Footer>
        <Button variant="outline-secondary" onClick={onHide}>
          <FaTimes className="me-2" />
          Cerrar
        </Button>
        <Button 
          variant="primary" 
          onClick={handleDownload}
          disabled={loading || error}
        >
          <FaDownload className="me-2" />
          Descargar PDF
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default CVViewer;