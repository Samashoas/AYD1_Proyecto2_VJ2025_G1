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

// Servicios de autenticación y registro para usuarios
export const usuarioAuth = {
  registrar: async (formData) => {
    // Asegurar que enviamos los datos en el formato correcto
    const userData = {
      nombre: formData.nombre,
      apellido: formData.apellido,
      cui: formData.cui,
      genero: formData.genero,
      direccion: formData.direccion,
      telefono: formData.telefono,
      fechaNacimiento: formData.fechaNacimiento,
      correo: formData.correo,
      password: formData.password || formData.passw,  // Aceptar ambos
      foto: formData.foto,
      dpi: formData.dpi,
    };

    const response = await fetch(`${API_BASE_URL}/registro/usuario`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(userData)
    });
    return handleResponse(response);
  },
  obtenerPerfil: async () => {
    const response = await fetch(`${API_BASE_URL}/usuario/perfil`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },
   actualizarPerfil: async (datosActualizacion) => {
    const response = await fetch(`${API_BASE_URL}/usuario/perfil`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(datosActualizacion)
    });
    return handleResponse(response);
  },

  login: async (correo, passw) => {
    const response = await fetch(`${API_BASE_URL}/login/usuario`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ correo, passw })
    });
    return handleResponse(response);
  }
};


// Servicios de empleos para usuarios
export const empleosUsuarioApi = {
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

  // Buscar empleos por área de trabajo
  buscarPorArea: async (areaId) => {
    const response = await fetch(`${API_BASE_URL}/usuario/empleos/area/${areaId}`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Obtener detalles completos de un empleo
  obtenerDetalleEmpleo: async (empleoId) => {
    const response = await fetch(`${API_BASE_URL}/usuario/empleo/${empleoId}/detalle`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Aplicar a un empleo con CV en base64
  aplicarEmpleo: async (empleoId, cvBase64) => {
    const response = await fetch(`${API_BASE_URL}/usuario/empleo/${empleoId}/aplicar`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ cv_base64: cvBase64 })
    });
    return handleResponse(response);
  },

  // Convertir PDF a base64 directamente en el frontend
  convertirPdfABase64: async (archivo) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = function(event) {
        try {
          // Obtener el resultado como base64
          const base64String = event.target.result;
          
          // Remover el prefijo "data:application/pdf;base64," si existe
          const base64Content = base64String.includes(',') 
            ? base64String.split(',')[1] 
            : base64String;
          
          resolve({
            base64_content: base64Content,
            filename: archivo.name,
            size_bytes: archivo.size
          });
        } catch (error) {
          reject(new Error('Error al convertir PDF a base64: ' + error.message));
        }
      };
      
      reader.onerror = function() {
        reject(new Error('Error al leer el archivo PDF'));
      };
      
      // Leer el archivo como base64
      reader.readAsDataURL(archivo);
    });
  },
  
  verificarAplicacionExistente: async (empleoId) => {
    const response = await fetch(`${API_BASE_URL}/usuario/empleo/${empleoId}/verificar-aplicacion`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Obtener todos los empleos disponibles con filtros
  obtenerEmpleos: async (filtros = {}) => {
    const queryParams = new URLSearchParams();
    
    // Agregar filtros si existen
    if (filtros.fecha_desde) queryParams.append('fecha_desde', filtros.fecha_desde);
    if (filtros.fecha_hasta) queryParams.append('fecha_hasta', filtros.fecha_hasta);
    if (filtros.jornada_id) queryParams.append('jornada_id', filtros.jornada_id);
    if (filtros.modalidad_id) queryParams.append('modalidad_id', filtros.modalidad_id);
    if (filtros.area_id) queryParams.append('area_id', filtros.area_id);
    if (filtros.lugar_trabajo) queryParams.append('lugar_trabajo', filtros.lugar_trabajo);
    
    const url = `${API_BASE_URL}/usuario/empleos${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
    
    const response = await fetch(url, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Obtener opciones para filtros
  obtenerFiltrosEmpleos: async () => {
    const response = await fetch(`${API_BASE_URL}/usuario/filtros-empleos`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // ...existing code...

  verificarAplicacionExistente: async (empleoId) => {
    const response = await fetch(`${API_BASE_URL}/usuario/empleo/${empleoId}/verificar-aplicacion`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Calificar empresa
  calificarEmpresa: async (datosCalificacion) => {
    const response = await fetch(`${API_BASE_URL}/usuario/calificar-empresa`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        aplicacion_id: datosCalificacion.aplicacion_id,
        calificacion: datosCalificacion.calificacion,
        descripcion: datosCalificacion.comentario || datosCalificacion.descripcion
      })
    });
    return handleResponse(response);
  },

  // Ver calificaciones de una empresa
  verCalificacionesEmpresa: async (empresaId) => {
    const response = await fetch(`${API_BASE_URL}/usuario/empresa/${empresaId}/calificaciones`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Reportar empresa
  reportarEmpresa: async (datosReporte) => {
    const response = await fetch(`${API_BASE_URL}/usuario/reportar-empresa`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        aplicacion_id: datosReporte.aplicacion_id,
        categoria_reporte_id: datosReporte.categoria || datosReporte.categoria_reporte_id,
        descripcion: datosReporte.descripcion
      })
    });
    return handleResponse(response);
  },

  obtenerCategoriasReportesEmpresas: async () => {
    const response = await fetch(`${API_BASE_URL}/usuario/categorias-reportes-empresas`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  }
};

// Servicios de aplicaciones para usuarios
export const aplicacionesUsuarioApi = {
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
  }
};

export const authUsuarioApi = {
  // Solicitar token de recuperación de contraseña
  solicitarRecuperacionPassword: async (correo) => {
    const response = await fetch(`${API_BASE_URL}/auth/solicitar-recuperacion-password`, {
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
    const response = await fetch(`${API_BASE_URL}/auth/cambiar-password-con-token`, {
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
    const response = await fetch(`${API_BASE_URL}/auth/verificar-correo`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ correo, token })
    });
    return handleResponse(response);
  }
};

export const usuarioApi = {
  ...usuarioAuth,
  ...empleosUsuarioApi,
  ...aplicacionesUsuarioApi,
  ...authUsuarioApi
};