const API_BASE_URL = 'http://127.0.0.1:5000/api';

// Utilidad para manejar respuestas
const handleResponse = async (response) => {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Error del servidor' }));
    throw new Error(error.error || `Error ${response.status}`);
  }
  return response.json();
};

// Servicios de autenticación del admin
export const adminAuth = {
  // Primer paso del login
  loginStep1: async (correo, passw) => {
    const response = await fetch(`${API_BASE_URL}/admin/login/step1`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ correo, passw })
    });
    return handleResponse(response);
  },

  // Segundo paso con archivo
  loginStep2WithFile: async (tempToken, file) => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await fetch(`${API_BASE_URL}/admin/login/step2`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${tempToken}` },
      body: formData
    });
    return handleResponse(response);
  },

  // Segundo paso con contraseña encriptada
  loginStep2WithPassword: async (tempToken, encryptedPassword) => {
    const response = await fetch(`${API_BASE_URL}/admin/login/step2`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${tempToken}` 
      },
      body: JSON.stringify({ encrypted_password: encryptedPassword })
    });
    return handleResponse(response);
  },

  // Obtener contraseña encriptada (para testing)
  getEncryptedPassword: async () => {
    const response = await fetch(`${API_BASE_URL}/admin/get-encrypted-password`);
    return handleResponse(response);
  }
};

// Servicios de empresas
export const empresasApi = {
  // Obtener empresas pendientes
  getPendientes: async (token) => {
    const response = await fetch(`${API_BASE_URL}/admin/empresas/pendientes`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return handleResponse(response);
  },

  // Obtener empresas aceptadas
  getAceptadas: async (token) => {
    const response = await fetch(`${API_BASE_URL}/admin/empresas/aceptadas`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return handleResponse(response);
  },

  // Aprobar/rechazar empresa
  aprobar: async (token, empresaId, aceptar) => {
    const response = await fetch(`${API_BASE_URL}/admin/empresas/${empresaId}/aprobar`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}` 
      },
      body: JSON.stringify({ aceptar })
    });
    return handleResponse(response);
  },

  // Dar de baja empresa
  darDeBaja: async (token, empresaId) => {
    const response = await fetch(`${API_BASE_URL}/admin/empresas/${empresaId}/dar-baja`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return handleResponse(response);
  }
};

// Servicios de usuarios
export const usuariosApi = {
  // Obtener usuarios
  getUsuarios: async (token) => {
    const response = await fetch(`${API_BASE_URL}/admin/usuarios`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return handleResponse(response);
  },

  // Dar de baja usuario
  darDeBaja: async (token, usuarioId) => {
    const response = await fetch(`${API_BASE_URL}/admin/usuarios/${usuarioId}/dar-baja`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return handleResponse(response);
  }
};

export const reportesApi = {
  // Top 3 empresas con más empleos
  getEmpresasMasEmpleos: async (token) => {
    const response = await fetch(`${API_BASE_URL}/admin/reportes/empresas-mas-empleos`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return handleResponse(response);
  },

  // Áreas más buscadas
  getAreasMasBuscadas: async (token) => {
    const response = await fetch(`${API_BASE_URL}/admin/reportes/areas-mas-buscadas`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return handleResponse(response);
  },

  // Estado de empresas (pie chart)
  getEstadoEmpresas: async (token) => {
    const response = await fetch(`${API_BASE_URL}/admin/reportes/estado-empresas`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return handleResponse(response);
  },

  // Top empleos con más aplicaciones
  getEmpleosMasAplicaciones: async (token) => {
    const response = await fetch(`${API_BASE_URL}/admin/reportes/empleos-mas-aplicaciones`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return handleResponse(response);
  }
};