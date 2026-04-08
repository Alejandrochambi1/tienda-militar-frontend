import api from './axiosConfig';

export const sucursalApi = {
    // Obtener todas las sucursales
    getTodas: async () => {
        const response = await api.get('/Sucursal');
        return response.data;
    },
    
    // Obtener sucursal por ID
    getById: async (id) => {
        const response = await api.get(`/Sucursal/${id}`);
        return response.data;
    },
    
    // Crear nueva sucursal
    create: async (data) => {
        const response = await api.post('/Sucursal', data);
        return response.data;
    },
    
    // Actualizar sucursal
    update: async (id, data) => {
        const response = await api.put(`/Sucursal/${id}`, data);
        return response.data;
    },
    
    // Eliminar (cerrar) sucursal
    delete: async (id) => {
        const response = await api.delete(`/Sucursal/${id}`);
        return response.data;
    },
    
    // Obtener solo sucursales activas
    getActivas: async () => {
        const response = await api.get('/Sucursal/activas');
        return response.data;
    },
    
    // Obtener sucursales por departamento
    getPorDepartamento: async (departamento) => {
        const response = await api.get(`/Sucursal/por-departamento/${departamento}`);
        return response.data;
    }
};