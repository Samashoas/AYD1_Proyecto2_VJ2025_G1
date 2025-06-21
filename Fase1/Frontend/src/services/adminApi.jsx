const API_BASE_URL = 'http://127.0.0.1:5000/api';

const handleResponse = async (response) => {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Error del servidor' }));
    throw new Error(error.error || `Error ${response.status}`);
  }
  return response.json();
};

// Servicios de autenticación para administradores (NO CAMBIAR - YA FUNCIONA)
export const adminAuth = {
  // Primer paso del login
  loginStep1: async (email, password) => {
    const response = await fetch(`${API_BASE_URL}/login/admin/step1`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ correo: email, passw: password })
    });
    return handleResponse(response);
  },

  // Segundo paso con archivo
  loginStep2WithFile: async (tempToken, file) => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await fetch(`${API_BASE_URL}/login/admin/step2`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${tempToken}`
      },
      body: formData
    });
    return handleResponse(response);
  }
};

// APIs para gestión de empresas
export const empresasApi = {
  // Obtener empresas pendientes de aprobación
  getPendientes: async (token) => {
    const response = await fetch(`${API_BASE_URL}/admin/empresas/pendientes`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return handleResponse(response);
  },

  // Obtener empresas ya aceptadas
  getAceptadas: async (token) => {
    const response = await fetch(`${API_BASE_URL}/admin/empresas/aceptadas`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return handleResponse(response);
  },

  // Aprobar una empresa
  aprobar: async (token, empresaId) => {
    const response = await fetch(`${API_BASE_URL}/admin/empresas/${empresaId}/aprobar`, {
      method: 'PUT',
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ aceptar: true })
    });
    return handleResponse(response);
  },

  // Rechazar una empresa
  rechazar: async (token, empresaId) => {
    const response = await fetch(`${API_BASE_URL}/admin/empresas/${empresaId}/aprobar`, {
      method: 'PUT',
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ aceptar: false })
    });
    return handleResponse(response);
  },

  // Dar de baja una empresa
  darDeBaja: async (token, empresaId) => {
    const response = await fetch(`${API_BASE_URL}/admin/empresas/${empresaId}/dar-baja`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return handleResponse(response);
  }
};

// APIs para gestión de usuarios
export const usuariosApi = {
  // Obtener todos los usuarios
  getUsuarios: async (token) => {
    const response = await fetch(`${API_BASE_URL}/admin/usuarios`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return handleResponse(response);
  },

  // Dar de baja un usuario
  darDeBaja: async (token, usuarioId) => {
    const response = await fetch(`${API_BASE_URL}/admin/usuarios/${usuarioId}/dar-baja`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return handleResponse(response);
  }
};

// APIs para reportes
export const reportesApi = {
  // Top 3 empresas con más empleos publicados
  getEmpresasMasEmpleos: async (token) => {
    const response = await fetch(`${API_BASE_URL}/admin/reportes/empresas-mas-empleos`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return handleResponse(response);
  },

  // Áreas de trabajo más buscadas
  getAreasMasBuscadas: async (token) => {
    const response = await fetch(`${API_BASE_URL}/admin/reportes/areas-mas-buscadas`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return handleResponse(response);
  },

  // Estado de empresas (aprobadas vs pendientes vs inactivas)
  getEstadoEmpresas: async (token) => {
    const response = await fetch(`${API_BASE_URL}/admin/reportes/estado-empresas`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return handleResponse(response);
  },

  // Top 3 empleos con más aplicaciones
  getEmpleosMasAplicaciones: async (token) => {
    const response = await fetch(`${API_BASE_URL}/admin/reportes/empleos-mas-aplicaciones`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return handleResponse(response);
  }
};