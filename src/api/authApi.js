import api from './axiosConfig';

export const authApi = {
  // LOGIN PARA TODOS LOS ROLES
  login: async (email, password) => {
    try {
      const response = await api.post('/Auth/login', { email, password });
      const data = response.data;
      
      // El backend devuelve: { success, accessToken, refreshToken, user }
      if (data.success && data.accessToken) {
        const user = {
          id: data.user.id,
          email: data.user.email,
          nombre: data.user.nombre,
          apellido: data.user.apellido,
          role: data.user.rol,
          sucursalId: data.user.sucursalId
        };
        
        localStorage.setItem('token', data.accessToken);
        if (data.refreshToken) localStorage.setItem('refreshToken', data.refreshToken);
        localStorage.setItem('user', JSON.stringify(user));
        
        return { success: true, accessToken: data.accessToken, user };
      }
      return { success: false, message: data.message || 'Error en el login' };
    } catch (error) {
      throw error.response?.data || { message: "Error de conexión con el servidor" };
    }
  },

  // REGISTRO EXCLUSIVO PARA CLIENTES EXTERNOS
  registerCliente: async (clienteData) => {
    try {
      const response = await api.post('/Auth/register', clienteData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: "Error al registrar cliente" };
    }
  },

  // REFRESH TOKEN
  refreshToken: async (refreshToken) => {
    try {
      const response = await api.post('/Auth/refresh', { refreshToken });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: "Error al renovar token" };
    }
  },

  // REVOKE TOKEN
  revokeToken: async (refreshToken) => {
    try {
      const response = await api.post('/Auth/revoke', { refreshToken });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: "Error al revocar token" };
    }
  },

  // CERRAR SESIÓN
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    window.location.href = '/login';
  }
};