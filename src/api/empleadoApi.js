import api from './axiosConfig';

export const empleadoApi = {
    // Obtener todos los empleados
    getTodos: async () => {
        try {
            const response = await api.get('/Empleado');
            return response.data;
        } catch (error) {
            console.error('Error en getTodos:', error);
            throw error;
        }
    },
    
    // Obtener empleado por ID
    getById: async (id) => {
        try {
            const response = await api.get(`/Empleado/${id}`);
            return response.data;
        } catch (error) {
            console.error('Error en getById:', error);
            throw error;
        }
    },
    
    // Crear nuevo empleado
    create: async (data) => {
        try {
            // Asegurar que los datos tengan el formato correcto
            const payload = {
                nombre: data.nombre,
                apellido: data.apellido,
                edad: Number(data.edad),
                telefono: data.telefono || '',
                direccion: data.direccion || '',
                rol: Number(data.rol),
                departamento: Number(data.departamento),
                sucursalId: data.sucursalId,
                password: data.password || undefined
            };
            
            console.log('Creando empleado con payload:', payload);
            const response = await api.post('/Empleado', payload);
            return response.data;
        } catch (error) {
            console.error('Error en create:', error);
            throw error;
        }
    },
    
    // Actualizar empleado
    update: async (id, data) => {
        try {
            const response = await api.put(`/Empleado/${id}`, data);
            return response.data;
        } catch (error) {
            console.error('Error en update:', error);
            throw error;
        }
    },
    
    // Eliminar (dar de baja) empleado
    delete: async (id) => {
        try {
            const response = await api.delete(`/Empleado/${id}`);
            return response.data;
        } catch (error) {
            console.error('Error en delete:', error);
            throw error;
        }
    },
    
    // Obtener empleados por sucursal
    getPorSucursal: async (sucursalId) => {
        try {
            const response = await api.get(`/Empleado/por-sucursal/${sucursalId}`);
            return response.data;
        } catch (error) {
            console.error('Error en getPorSucursal:', error);
            throw error;
        }
    },
    
    // Obtener empleados por rol
    getPorRol: async (rol) => {
        try {
            const response = await api.get(`/Empleado/por-rol/${rol}`);
            return response.data;
        } catch (error) {
            console.error('Error en getPorRol:', error);
            throw error;
        }
    }
};