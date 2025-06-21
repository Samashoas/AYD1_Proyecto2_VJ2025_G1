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
  return localStorage.getItem('empresa_token');
};

// Headers con autenticación
const getAuthHeaders = () => {
  const token = getToken();
  return {
    'Content-Type': 'application/json',
    'Authorization': token ? `Bearer ${token}` : ''
  };
};

// Servicios de autenticación y registro para empresas
export const empresaAuth = {
  // Registro de empresa  
  registrar: async (formData) => {
    const payload = {
      nombre: formData.nombreEmpresa,
      nit: parseInt(formData.nit),
      direccion: formData.direccion,
      telefono: formData.telefono,
      correo: formData.email,
      passw: formData.password,
      id_GiroNegocio: formData.giroNegocioId
    };
    
    const response = await fetch(`${API_BASE_URL}/registro/empresa`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    
    const result = await handleResponse(response);
    return result;
  },

  // Login de empresa
  login: async (correo, passw) => {
    const response = await fetch(`${API_BASE_URL}/login/empresa`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ correo, passw })
    });
    
    const result = await handleResponse(response);
    return result;
  }
};

// Mapeo de giros de negocio (debe coincidir con la base de datos)
export const girosNegocio = [
  { id: 1, nombre: 'Restaurante' },
  { id: 2, nombre: 'Tienda de Ropa' },
  { id: 3, nombre: 'Papelería' },
  { id: 4, nombre: 'Farmacia' },
  { id: 5, nombre: 'Ferretería' },
  { id: 6, nombre: 'Supermercado' },
  { id: 7, nombre: 'Panadería' },
  { id: 8, nombre: 'Finanzas' },
  { id: 9, nombre: 'Estética/Salón de Belleza' },
  { id: 10, nombre: 'Tienda de Electrónica' },
  { id: 11, nombre: 'Librería' },
  { id: 12, nombre: 'Tienda de Mascotas' },
  { id: 13, nombre: 'Centro de Copiado' },
  { id: 14, nombre: 'Venta de Celulares' },
  { id: 15, nombre: 'Agencia de Viajes' }
];

export const empleosEmpresaApi = {
  // Obtener catálogos para el formulario
  obtenerCatalogos: async () => {
    const response = await fetch(`${API_BASE_URL}/empresa/catalogos`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Publicar nuevo empleo
  publicarEmpleo: async (datosEmpleo) => {
    const response = await fetch(`${API_BASE_URL}/empresa/empleo/publicar`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(datosEmpleo)
    });
    return handleResponse(response);
  },

  // Obtener historial de empleos
  obtenerHistorial: async () => {
    const response = await fetch(`${API_BASE_URL}/empresa/empleos/historial`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  }
};

// Servicios de aplicaciones
export const aplicacionesEmpresaApi = {
  // Obtener todas las aplicaciones recibidas
  obtenerAplicaciones: async () => {
    const response = await fetch(`${API_BASE_URL}/empresa/aplicaciones`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Ver CV y marcarlo automáticamente como visto
  verCV: async (aplicacionId) => {
    const response = await fetch(`${API_BASE_URL}/empresa/aplicacion/${aplicacionId}/cv`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Marcar aplicante como finalista
  marcarFinalista: async (aplicacionId) => {
    const response = await fetch(`${API_BASE_URL}/empresa/aplicacion/${aplicacionId}/finalista`, {
      method: 'PUT',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Finalizar proceso (marcar como no apto)
  finalizarProceso: async (aplicacionId) => {
    const response = await fetch(`${API_BASE_URL}/empresa/aplicacion/${aplicacionId}/finalizar`, {
      method: 'PUT',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Obtener detalles completos de una aplicación
  obtenerDetalles: async (aplicacionId) => {
    const response = await fetch(`${API_BASE_URL}/empresa/aplicacion/${aplicacionId}/detalles`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  }
};