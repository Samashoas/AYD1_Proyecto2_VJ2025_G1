import React from 'react';

const ApplicationStatusBadge = ({ status }) => {
  const statusClasses = {
    'Pendiente': 'bg-warning text-dark',
    'CV visto': 'bg-info text-white',
    'Finalista': 'bg-success text-white',
    'Proceso Finalizado': 'bg-danger text-white',
    'Cancelado': 'bg-secondary text-white'
  };

  return (
    <span className={`badge ${statusClasses[status] || 'bg-secondary'}`}>
      {status}
    </span>
  );
};

export default ApplicationStatusBadge;