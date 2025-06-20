// api/usuarioApi.js
const API_BASE_URL = 'http://127.0.0.1:5000/api';

const handleResponse = async (response) => {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Error del servidor' }));
    throw new Error(error.error || `Error ${response.status}`);
  }
  return response.json();
};

export const usuarioApi = {
  login: async (correo, passw) => {
    const response = await fetch(`${API_BASE_URL}/login/usuario`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ correo, passw })
    });
    const result = await handleResponse(response);
    return result;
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
    const result = await handleResponse(response);
    return result;
  }
};
