import React from 'react';
import { Spinner } from 'react-bootstrap';
import { Calendar, Person, Building, Search, Eye } from 'react-bootstrap-icons';
import ApplicationStatusBadge from './ApplicationStatusBadge';

const ApplicationsView = ({ 
  applications, 
  searchTerm, 
  filterStatus, 
  onSearchChange, 
  onFilterChange, 
  onSelectApplication,
  loading 
}) => {
  const filteredApplications = applications.filter(app => {
    const matchesSearch = app.nombreCompleto.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         app.puesto.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'todos' || app.estado === filterStatus;
    return matchesSearch && matchesFilter;
  });

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Cargando aplicaciones...</p>
      </div>
    );
  }

  return (
    <div className="mb-4">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4">
        <h2 className="mb-3 mb-md-0">Gestión de Aplicaciones</h2>
        <div className="d-flex flex-column flex-md-row gap-3 w-100 w-md-auto">
          <div className="input-group" style={{ maxWidth: '300px' }}>
            <span className="input-group-text">
              <Search />
            </span>
            <input
              type="text"
              className="form-control"
              placeholder="Buscar aplicaciones..."
              value={searchTerm}
              onChange={onSearchChange}
            />
          </div>
          <select
            className="form-select"
            value={filterStatus}
            onChange={onFilterChange}
            style={{ maxWidth: '200px' }}
          >
            <option value="todos">Todos los estados</option>
            <option value="Pendiente">Pendiente</option>
            <option value="CV visto">CV visto</option>
            <option value="Finalista">Finalista</option>
            <option value="Proceso Finalizado">Proceso Finalizado</option>
          </select>
        </div>
      </div>

      <div className="card">
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead className="table-light">
              <tr>
                <th>
                  <div className="d-flex align-items-center gap-2">
                    <Calendar /> Fecha
                  </div>
                </th>
                <th>
                  <div className="d-flex align-items-center gap-2">
                    <Person /> Nombre
                  </div>
                </th>
                <th>
                  <div className="d-flex align-items-center gap-2">
                    <Building /> Puesto
                  </div>
                </th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredApplications.length > 0 ? (
                filteredApplications.map(app => (
                  <tr key={app.id}>
                    <td>{new Date(app.fecha).toLocaleDateString('es-GT')}</td>
                    <td className="fw-semibold">{app.nombreCompleto}</td>
                    <td>{app.puesto}</td>
                    <td>
                      <ApplicationStatusBadge status={app.estado} />
                    </td>
                    <td>
                      <button 
                        className="btn btn-link p-0 text-decoration-none"
                        onClick={() => onSelectApplication(app)}
                      >
                        <Eye className="me-1" /> Ver
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="text-center py-4 text-muted">
                    No se encontraron aplicaciones
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ApplicationsView;