import React from 'react';
import { Spinner } from 'react-bootstrap';
import { 
  Plus, GeoAlt, Building, Cash, Clock, 
  PeopleFill, FileEarmarkText 
} from 'react-bootstrap-icons';
import JobStatusBadge from './JobStatusBadge';

const JobHistoryView = ({ jobs, onCreateJob, loading }) => {
  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Cargando historial...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Historial de Puestos</h2>
        <button 
          className="btn btn-warning d-flex align-items-center"
          onClick={onCreateJob}
        >
          <Plus className="me-2" /> Nuevo Puesto
        </button>
      </div>

      <div className="row g-4">
        {jobs.length > 0 ? (
          jobs.map(job => (
            <div key={job.id} className="col-md-6">
              <div className="card h-100">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div>
                      <h3 className="h5 mb-1">{job.nombre}</h3>
                      <p className="text-muted mb-0">{job.area_trabajo}</p>
                    </div>
                    <JobStatusBadge status={job.estado} />
                  </div>

                  <div className="row g-2 mb-3">
                    <div className="col-6">
                      <small className="text-muted d-flex align-items-center">
                        <GeoAlt className="me-2" /> {job.ubicacion}
                      </small>
                    </div>
                    <div className="col-6">
                      <small className="text-muted d-flex align-items-center">
                        <Cash className="me-2" /> Q{job.sueldo.toLocaleString()}/mes
                      </small>
                    </div>
                    <div className="col-6">
                      <small className="text-muted d-flex align-items-center">
                        <Clock className="me-2" /> {job.jornada_laboral}
                      </small>
                    </div>
                    <div className="col-6">
                      <small className="text-muted d-flex align-items-center">
                        <Building className="me-2" /> {job.modalidad_trabajo}
                      </small>
                    </div>
                    <div className="col-6">
                      <small className="text-muted d-flex align-items-center">
                        <PeopleFill className="me-2" /> {job.aplicaciones} aplicaciones
                      </small>
                    </div>
                    <div className="col-6">
                      <small className="text-muted d-flex align-items-center">
                        <FileEarmarkText className="me-2" /> {job.tipo_contrato}
                      </small>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-12">
            <div className="card">
              <div className="card-body text-center py-5 text-muted">
                <Building size={60} className="mb-3" />
                <h4>No hay puestos publicados</h4>
                <p>Comienza publicando tu primer puesto de trabajo</p>
                <button 
                  className="btn btn-warning"
                  onClick={onCreateJob}
                >
                  <Plus className="me-2" /> Publicar Puesto
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default JobHistoryView;