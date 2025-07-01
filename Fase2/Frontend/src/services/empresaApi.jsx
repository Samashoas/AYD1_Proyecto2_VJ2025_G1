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
      foto: formData.foto,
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
  },

  // Obtener perfil completo de la empresa
  obtenerPerfil: async () => {
    const response = await fetch(`${API_BASE_URL}/empresa/perfil`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Actualizar perfil de la empresa
  actualizarPerfil: async (datosActualizacion) => {
    const response = await fetch(`${API_BASE_URL}/empresa/perfil`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(datosActualizacion)
    });
    return handleResponse(response);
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
    try {
      const response = await fetch(`${API_BASE_URL}/empresa/catalogos`, {
        headers: getAuthHeaders()
      });
      return handleResponse(response);
    } catch (error) {
      console.warn('Error al obtener catálogos desde API, usando datos estáticos:', error);
      // Fallback a datos estáticos si falla la API
      return {
        tipos_contrato: [
          { id: 1, contrato: 'indefinido' },
          { id: 2, contrato: 'temporal' }
        ],
        jornadas_laborales: [
          { id: 1, jornada: 'tiempo completo' },
          { id: 2, jornada: 'medio tiempo' }
        ],
        modalidades_trabajo: [
          { id: 1, modalidad: 'presencial' },
          { id: 2, modalidad: 'remoto' },
          { id: 3, modalidad: 'hibrido' }
        ],
        areas_trabajo: [
          { id: 1, area_trabajo: 'IT' },
          { id: 2, area_trabajo: 'FINANZAS' },
          { id: 3, area_trabajo: 'RECURSOS HUMANOS' },
          { id: 4, area_trabajo: 'VENTAS' },
          { id: 5, area_trabajo: 'MARKETING' },
          { id: 6, area_trabajo: 'OPERACIONES' },
          { id: 7, area_trabajo: 'LOGÍSTICA' },
          { id: 8, area_trabajo: 'ATENCIÓN AL CLIENT' },
          { id: 9, area_trabajo: 'DESARROLLO DE SOFTWARE' },
          { id: 10, area_trabajo: 'ADMINISTRACIÓN' },
          { id: 11, area_trabajo: 'COMPRAS' },
          { id: 12, area_trabajo: 'SISTEMAS' },
          { id: 13, area_trabajo: 'LEGAL' }
        ],
        requerimientos: [
          { id: 1, requerimiento: 'Primaria' },
          { id: 2, requerimiento: 'Secundaria' },
          { id: 3, requerimiento: 'Bachillerato' },
          { id: 4, requerimiento: 'Universitario' },
          { id: 5, requerimiento: '0 años de experiencia' },
          { id: 6, requerimiento: '2 años de experiencia' },
          { id: 7, requerimiento: '5 años de experiencia' },
          { id: 8, requerimiento: '10 años de experiencia' },
          { id: 9, requerimiento: 'Español' },
          { id: 10, requerimiento: 'Inglés' },
          { id: 11, requerimiento: 'Español e Inglés' },
          { id: 12, requerimiento: '18-20' },
          { id: 13, requerimiento: '21-30' },
          { id: 14, requerimiento: '31-40' },
          { id: 15, requerimiento: '41-50' }
        ]
      };
    }
  },

  // Publicar nuevo empleo
  publicarEmpleo: async (formData) => {
    const response = await fetch(`${API_BASE_URL}/empresa/empleo/publicar`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(formData)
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
  // Obtener aplicaciones recibidas por la empresa
  obtenerAplicaciones: async (token) => {
    const response = await fetch(`${API_BASE_URL}/empresa/aplicaciones`, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });
    return handleResponse(response);
  },

  // Ver CV de aplicante (marca automáticamente como visto)
  verCV: async (token, aplicacionId) => {
    const response = await fetch(`${API_BASE_URL}/empresa/aplicacion/${aplicacionId}/cv`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    return handleResponse(response);
  },

  descargarCV: async (token, aplicacionId) => {
    const response = await fetch(`${API_BASE_URL}/empresa/aplicacion/${aplicacionId}/cv/download`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    if (!response.ok) {
      throw new Error('Error al descargar CV');
    }
    
    return response.blob(); // Retorna blob para descarga
  },

  obtenerDetallesAplicacion: async (token, aplicacionId) => {
    const response = await fetch(`${API_BASE_URL}/empresa/aplicacion/${aplicacionId}/detalles`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    return handleResponse(response);
  },

  // Marcar aplicación como finalista
  marcarFinalista: async (token, aplicacionId) => {
    const response = await fetch(`${API_BASE_URL}/empresa/aplicacion/${aplicacionId}/finalista`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });
    return handleResponse(response);
  },

  // Marcar proceso como finalizado
  finalizarProceso: async (token, aplicacionId) => {
    const response = await fetch(`${API_BASE_URL}/empresa/aplicacion/${aplicacionId}/finalizar`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });
    return handleResponse(response);
  }
};

export const authEmpresaApi = {
  // Solicitar token de recuperación de contraseña
  solicitarRecuperacionPassword: async (correo) => {
    const response = await fetch(`${API_BASE_URL}/auth/empresa/solicitar-recuperacion-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ correo })
    });
    return handleResponse(response);
  },

  // Cambiar contraseña con token
  cambiarPasswordConToken: async (datosRecuperacion) => {
    const response = await fetch(`${API_BASE_URL}/auth/empresa/cambiar-password-con-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(datosRecuperacion)
    });
    return handleResponse(response);
  },

  // Verificar correo electrónico
  verificarCorreo: async (correo, token) => {
    const response = await fetch(`${API_BASE_URL}/auth/empresa/verificar-correo`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ correo, token })
    });
    return handleResponse(response);
  }
};

export const empresaApi = {
  ...empresaAuth,
  ...empleosEmpresaApi,
  ...aplicacionesEmpresaApi,
  ...authEmpresaApi,
};