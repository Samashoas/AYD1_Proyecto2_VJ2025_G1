import React from 'react';

const JobStatusBadge = ({ status }) => {
  const statusClasses = {
    'Activo': 'bg-success text-white',
    'Finalizado': 'bg-secondary text-white',
    'Inactivo': 'bg-danger text-white'
  };

  return (
    <span className={`badge ${statusClasses[status] || 'bg-secondary'}`}>
      {status}
    </span>
  );
};

export default JobStatusBadge;