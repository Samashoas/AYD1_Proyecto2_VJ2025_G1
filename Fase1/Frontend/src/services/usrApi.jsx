const API_BASE_URL = 'http://127.0.0.1:5000/api';

const handleResponse = async (response) => {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Error del servidor' }));
    throw new Error(error.error || `Error ${response.status}`);
  }
  return response.json();
};

// Función para obtener el token del localStorage
const getToken = () => {
  return localStorage.getItem('usuario_token');
};

// Headers con autenticación
const getAuthHeaders = () => {
  const token = getToken();
  return {
    'Content-Type': 'application/json',
    'Authorization': token ? `Bearer ${token}` : ''
  };
};

export const usuarioAuth = {
  login: async (correo, passw) => {
    const response = await fetch(`${API_BASE_URL}/login/usuario`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ correo, passw })
    });
    return handleResponse(response);
  },

  registrar: async (formData) => {
    const payload = {
      nombre: formData.nombre,
      apellido: formData.apellido,
      cui: formData.cui,
      genero: formData.genero.toLowerCase(),
      direccion: formData.direccion,
      fecha_nacimiento: formData.fechaNacimiento,
      telefono: formData.telefono,
      correo: formData.correo,
      passw: formData.password
    };

    const response = await fetch(`${API_BASE_URL}/registro/usuario`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return handleResponse(response);
  }
};

// API para funcionalidades del usuario autenticado
export const usuarioApi = {
  ...usuarioAuth,

  // Obtener todos los empleos disponibles
  obtenerEmpleos: async () => {
    const response = await fetch(`${API_BASE_URL}/usuario/empleos`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Obtener áreas de trabajo disponibles
  obtenerAreas: async () => {
    const response = await fetch(`${API_BASE_URL}/usuario/areas-trabajo`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Buscar empleos por área
  buscarPorArea: async (areaId) => {
    const response = await fetch(`${API_BASE_URL}/usuario/empleos/area/${areaId}`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Obtener detalles de un empleo específico
  obtenerDetalleEmpleo: async (empleoId) => {
    const response = await fetch(`${API_BASE_URL}/usuario/empleo/${empleoId}/detalle`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Aplicar a un empleo
  aplicarEmpleo: async (empleoId, cvBase64) => {
    const response = await fetch(`${API_BASE_URL}/usuario/empleo/${empleoId}/aplicar`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ cv_base64: cvBase64 })
    });
    return handleResponse(response);
  },

  // Obtener mis aplicaciones
  obtenerMisAplicaciones: async () => {
    const response = await fetch(`${API_BASE_URL}/usuario/mis-aplicaciones`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Cancelar una aplicación
  cancelarAplicacion: async (aplicacionId) => {
    const response = await fetch(`${API_BASE_URL}/usuario/aplicacion/${aplicacionId}/cancelar`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Convertir PDF a base64
  convertirPdfABase64: async (archivo) => {
    const formData = new FormData();
    formData.append('file', archivo);
    
    const response = await fetch(`${API_BASE_URL}/utils/pdf-to-base64`, {
      method: 'POST',
      body: formData
    });
    return handleResponse(response);
  }
};

export default usuarioApi;