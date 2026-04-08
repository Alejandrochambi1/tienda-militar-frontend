import api from './axiosConfig';

export const ventaApi = {
    // Buscar producto (Central o Sucursal)
    buscarProducto: async (query) => {
        const response = await api.get(`/Venta/buscar-producto?query=${encodeURIComponent(query)}`);
        return response.data;
    },
    
    // Crear venta
    crearVenta: async (data) => {
        try {
            console.log('Enviando datos de venta:', data);
            const response = await api.post('/Venta/crear', data);
            return response.data;
        } catch (error) {
            console.error('Error en crearVenta:', error);
            console.error('Detalles del error:', error.response?.data);
            throw error;
        }
    },
    
    // Cerrar caja (Libro de Actas)
    cerrarCaja: async () => {
        try {
            const response = await api.post('/Venta/cerrar-caja');
            return response.data;
        } catch (error) {
            console.error('Error en cerrarCaja:', error);
            console.error('Detalles del error:', error.response?.data);
            throw error;
        }
    },
    
    // Reporte global (Admin)
    getReporteGlobal: async (desde = null, hasta = null) => {
        let url = '/Venta/reporte-global';
        const params = new URLSearchParams();
        if (desde) params.append('desde', desde);
        if (hasta) params.append('hasta', hasta);
        if (params.toString()) url += `?${params.toString()}`;
        const response = await api.get(url);
        return response.data;
    },
    
    // Reporte por sucursal (Admin)
    getReportePorSucursal: async (sucursalId, desde = null, hasta = null) => {
        let url = `/Venta/reporte-por-sucursal/${sucursalId}`;
        const params = new URLSearchParams();
        if (desde) params.append('desde', desde);
        if (hasta) params.append('hasta', hasta);
        if (params.toString()) url += `?${params.toString()}`;
        const response = await api.get(url);
        return response.data;
    }
    
};