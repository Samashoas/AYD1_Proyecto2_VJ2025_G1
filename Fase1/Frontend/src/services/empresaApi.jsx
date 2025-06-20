const API_BASE_URL = 'http://127.0.0.1:5000/api';

const handleResponse = async (response) => {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Error del servidor' }));
    throw new Error(error.error || `Error ${response.status}`);
  }
  return response.json();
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
  obtenerCatalogos: async (token) => {
    const response = await fetch(`${API_BASE_URL}/empresa/catalogos`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return handleResponse(response);
  },

  // Publicar nuevo empleo
  publicarEmpleo: async (token, datosEmpleo) => {
    const response = await fetch(`${API_BASE_URL}/empresa/empleo/publicar`, {
      method: 'POST',
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(datosEmpleo)
    });
    return handleResponse(response);
  },

  // Obtener historial de empleos
  obtenerHistorial: async (token) => {
    const response = await fetch(`${API_BASE_URL}/empresa/empleos/historial`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return handleResponse(response);
  }
};

// Servicios de aplicaciones (placeholder para después)
export const aplicacionesEmpresaApi = {
  // TODO: Implementar después
  obtenerAplicaciones: async (token) => {
    // Implementaremos esto después
    throw new Error('Funcionalidad no implementada aún');
  },

  verCV: async (token, aplicacionId) => {
    // Implementaremos esto después
    throw new Error('Funcionalidad no implementada aún');
  },

  marcarFinalista: async (token, aplicacionId) => {
    // Implementaremos esto después
    throw new Error('Funcionalidad no implementada aún');
  },

  finalizarProceso: async (token, aplicacionId) => {
    // Implementaremos esto después
    throw new Error('Funcionalidad no implementada aún');
  }
};