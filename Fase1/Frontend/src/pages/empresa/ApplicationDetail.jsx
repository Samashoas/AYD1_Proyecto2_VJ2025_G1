import React, { useState } from 'react';
import { Spinner } from 'react-bootstrap';
import { 
  ArrowLeft, Envelope, FileEarmarkText, Download, 
  CheckCircle, XCircle 
} from 'react-bootstrap-icons';
import ApplicationStatusBadge from './ApplicationStatusBadge';

const ApplicationDetail = ({ application, onBack, onUpdateStatus, onDownloadCV }) => {
  const [loading, setLoading] = useState(false);

  const handleDownloadCV = async () => {
    try {
      setLoading(true);
      await onDownloadCV(application.id);
      // Marcar automáticamente como visto si era pendiente
      if (application.estado === 'Pendiente') {
        onUpdateStatus(application.id, 'CV visto');
      }
    } catch (error) {
      console.error('Error al descargar CV:', error);
      alert('Error al descargar el CV');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button 
        className="btn btn-outline-secondary mb-4 d-flex align-items-center"
        onClick={onBack}
      >
        <ArrowLeft className="me-2" /> Volver
      </button>

      <div className="card mb-4">
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-start mb-4">
            <div>
              <h2 className="mb-1">{application.nombreCompleto}</h2>
              <p className="text-muted mb-1">Aplicación para: {application.puesto}</p>
              <small className="text-muted">
                Fecha: {new Date(application.fecha).toLocaleDateString('es-GT')}
              </small>
            </div>
            <ApplicationStatusBadge status={application.estado} />
          </div>

          <div className="row">
            <div className="col-md-6">
              <div className="mb-4">
                <h5 className="mb-3">Información del Aplicante</h5>
                <div className="d-flex align-items-center mb-2">
                  <Envelope className="me-2 text-muted" />
                  <span>{application.email}</span>
                </div>
                {application.telefono && (
                  <div className="d-flex align-items-center mb-2">
                    <span className="me-2 text-muted">📱</span>
                    <span>{application.telefono}</span>
                  </div>
                )}
              </div>

              <div>
                <h5 className="mb-3">Currículum Vitae</h5>
                <div className="border rounded p-4 text-center">
                  <FileEarmarkText size={48} className="text-muted mb-3" />
                  <p className="text-muted mb-3">CV del aplicante</p>
                  <button 
                    className="btn btn-primary"
                    onClick={handleDownloadCV}
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <Spinner size="sm" className="me-2" />
                        Descargando...
                      </>
                    ) : (
                      <>
                        <Download className="me-2" /> Descargar CV
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="col-md-6">
              <h5 className="mb-3">Acciones</h5>
              <div className="d-grid gap-3">
                {(application.estado === 'CV visto' || application.estado === 'Pendiente') && (
                  <>
                    <button
                      className="btn btn-success d-flex align-items-center justify-content-center"
                      onClick={() => onUpdateStatus(application.id, 'Finalista')}
                    >
                      <CheckCircle className="me-2" /> Marcar como Finalista
                    </button>
                    <button
                      className="btn btn-danger d-flex align-items-center justify-content-center"
                      onClick={() => onUpdateStatus(application.id, 'Proceso Finalizado')}
                    >
                      <XCircle className="me-2" /> Marcar como No Apto
                    </button>
                  </>
                )}
                
                {application.estado === 'Finalista' && (
                  <div className="alert alert-success">
                    <strong>Aplicante marcado como finalista</strong>
                    <br />
                    <small>Se ha enviado notificación al aplicante</small>
                  </div>
                )}
                
                {application.estado === 'Proceso Finalizado' && (
                  <div className="alert alert-secondary">
                    <strong>Proceso finalizado</strong>
                    <br />
                    <small>Se ha notificado al aplicante</small>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApplicationDetail;