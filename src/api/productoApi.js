import api from './axiosConfig';

export const productoApi = {
    // Catálogo web (público)
    getCatalogoWeb: async (filtros = {}) => {
        const params = new URLSearchParams();
        if (filtros.categoria) params.append('categoria', filtros.categoria);
        if (filtros.marca) params.append('marca', filtros.marca);
        if (filtros.color) params.append('color', filtros.color);
        const url = `/Producto/catalogo-web${params.toString() ? `?${params.toString()}` : ''}`;
        const response = await api.get(url);
        return response.data;
    },
    
    
    // WhatsApp inteligente
    getContactoSmart: async (departamento) => {
        const response = await api.get(`/Producto/contacto-smart/${departamento}`);
        return response.data;
    },
    
    // Listado para Admin/Superior
    getAdminListado: async () => {
        const response = await api.get('/Producto/admin-listado');
        return response.data;
    },
    
    // Obtener producto por ID
    getProductoById: async (id) => {
        const response = await api.get(`/Producto/${id}`);
        return response.data;
    },
    
    // Crear producto
    crear: async (data) => {
        const response = await api.post('/Producto/crear', data);
        return response.data;
    },
    
    // Actualizar producto (información básica)
    update: async (id, data) => {
        const response = await api.put(`/Producto/${id}`, data);
        return response.data;
    },
    
    // ACTUALIZAR PRODUCTO COMPLETO (incluyendo variantes)
    updateCompleto: async (id, data) => {
        const response = await api.put(`/Producto/${id}/completo`, data);
        return response.data;
    },
    
    // Actualizar precios globales
    actualizarPrecios: async (items) => {
        const response = await api.put('/Producto/actualizar-precios-nacionales', items);
        return response.data;
    },
    
    // Actualizar stock central de una variante
    actualizarStock: async (varianteId, cantidad) => {
        const response = await api.patch(`/Producto/variante/${varianteId}/stock`, { cantidad });
        return response.data;
    },
    
    // Toggle mostrar en web
    toggleMostrarEnWeb: async (id) => {
        const response = await api.patch(`/Producto/${id}/toggle-web`);
        return response.data;
    },
    
    // Eliminar (descontinuar)
    delete: async (id) => {
        const response = await api.delete(`/Producto/${id}`);
        return response.data;
    }
};