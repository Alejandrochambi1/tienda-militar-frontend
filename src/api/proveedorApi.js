import api from './axiosConfig';

export const proveedorApi = {
    // Obtener todos los proveedores
    getAll: async () => {
        const response = await api.get('/Proveedor');
        return response.data;
    },
    
    // Obtener proveedor por ID
    getById: async (id) => {
        const response = await api.get(`/Proveedor/${id}`);
        return response.data;
    },
    
    // Crear nuevo proveedor
    create: async (data) => {
        const response = await api.post('/Proveedor', data);
        return response.data;
    },
    
    // Actualizar proveedor
    update: async (id, data) => {
        const response = await api.put(`/Proveedor/${id}`, data);
        return response.data;
    },
    
    // Eliminar (desactivar) proveedor
    delete: async (id) => {
        const response = await api.delete(`/Proveedor/${id}`);
        return response.data;
    },
    
    // Reactivar proveedor
    reactivate: async (id) => {
        const response = await api.patch(`/Proveedor/${id}/reactivar`);
        return response.data;
    },
    
    // Obtener solo proveedores activos
    getActivos: async () => {
        const response = await api.get('/Proveedor/activos');
        return response.data;
    }
};