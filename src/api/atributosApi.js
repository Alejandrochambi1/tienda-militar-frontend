import axiosInstance from './axiosConfig';

export const atributosApi = {
  // ========================================================
  // CATEGORIAS
  // ========================================================
  getCategorias: async () => {
    const response = await axiosInstance.get('/Atributos/categorias');
    return response.data;
  },
  getCategoriaById: async (id) => {
    const response = await axiosInstance.get(`/Atributos/categorias/${id}`);
    return response.data;
  },
  createCategoria: async (data) => {
    const response = await axiosInstance.post('/Atributos/categorias', data);
    return response.data;
  },
  updateCategoria: async (id, data) => {
    const response = await axiosInstance.put(`/Atributos/categorias/${id}`, data);
    return response.data;
  },
  deleteCategoria: async (id) => {
    const response = await axiosInstance.delete(`/Atributos/categorias/${id}`);
    return response.data;
  },

  // ========================================================
  // MARCAS
  // ========================================================
  getMarcasPorCategoria: async (categoriaId) => {
    const response = await axiosInstance.get(`/Atributos/marcas/${categoriaId}`);
    return response.data;
  },
  createMarca: async (data) => {
    const response = await axiosInstance.post('/Atributos/marcas', data);
    return response.data;
  },
  updateMarca: async (id, data) => {
    const response = await axiosInstance.put(`/Atributos/marcas/${id}`, data);
    return response.data;
  },
  deleteMarca: async (id) => {
    const response = await axiosInstance.delete(`/Atributos/marcas/${id}`);
    return response.data;
  },

  // ========================================================
  // TALLAS
  // ========================================================
  getTallasPorCategoria: async (categoriaId) => {
    const response = await axiosInstance.get(`/Atributos/tallas/${categoriaId}`);
    return response.data;
  },
  createTalla: async (data) => {
    const response = await axiosInstance.post('/Atributos/tallas', data);
    return response.data;
  },
  updateTalla: async (id, data) => {
    const response = await axiosInstance.put(`/Atributos/tallas/${id}`, data);
    return response.data;
  },
  deleteTalla: async (id) => {
    const response = await axiosInstance.delete(`/Atributos/tallas/${id}`);
    return response.data;
  },

  // ========================================================
  // COLORES
  // ========================================================
  getColores: async () => {
    const response = await axiosInstance.get('/Atributos/colores');
    return response.data;
  },
  createColor: async (data) => {
    const response = await axiosInstance.post('/Atributos/colores', data);
    return response.data;
  },
  updateColor: async (id, data) => {
    const response = await axiosInstance.put(`/Atributos/colores/${id}`, data);
    return response.data;
  },
  deleteColor: async (id) => {
    const response = await axiosInstance.delete(`/Atributos/colores/${id}`);
    return response.data;
  },

  // ========================================================
  // DESCUENTOS
  // ========================================================
  getDescuentos: async () => {
    const response = await axiosInstance.get('/Atributos/ver-descuentos');
    return response.data;
  },
  createDescuento: async (data) => {
    const response = await axiosInstance.post('/Atributos/crear-descuento', data);
    return response.data;
  },
  updateDescuento: async (id, data) => {
    const response = await axiosInstance.put(`/Atributos/actualizar-descuento/${id}`, data);
    return response.data;
  },
  deleteDescuento: async (id) => {
    const response = await axiosInstance.delete(`/Atributos/eliminar-descuento/${id}`);
    return response.data;
  }
};