// src/api/auditoriaApi.js
import api from './axiosConfig';

export const auditoriaApi = {
    getHistorialMovimientos: async (page = 1, pageSize = 20) => {
        const response = await api.get(`/Auditoria/historial-movimientos?page=${page}&pageSize=${pageSize}`);
        return response.data;
    },
    getReporteRentabilidad: async (desde = null, hasta = null) => {
        let url = '/Auditoria/reporte-rentabilidad';
        const params = new URLSearchParams();
        if (desde) params.append('desde', desde);
        if (hasta) params.append('hasta', hasta);
        if (params.toString()) url += `?${params.toString()}`;
        const response = await api.get(url);
        return response.data;
    },
    // ⚠️ CORREGIDO: el nombre correcto es getLibrosActas, no getLibrosActasGlobal
    getLibrosActas: async (sucursalId = null, desde = null, hasta = null) => {
        let url = '/Auditoria/libros-actas-global';
        const params = new URLSearchParams();
        if (sucursalId) params.append('sucursalId', sucursalId);
        if (desde) params.append('desde', desde);
        if (hasta) params.append('hasta', hasta);
        if (params.toString()) url += `?${params.toString()}`;
        const response = await api.get(url);
        return response.data;
    },
    getVentasPorSucursal: async (desde = null, hasta = null) => {
        let url = '/Auditoria/ventas-por-sucursal';
        const params = new URLSearchParams();
        if (desde) params.append('desde', desde);
        if (hasta) params.append('hasta', hasta);
        if (params.toString()) url += `?${params.toString()}`;
        const response = await api.get(url);
        return response.data;
    },
    getVentasPorEmpleado: async (desde = null, hasta = null) => {
        let url = '/Auditoria/ventas-por-empleado';
        const params = new URLSearchParams();
        if (desde) params.append('desde', desde);
        if (hasta) params.append('hasta', hasta);
        if (params.toString()) url += `?${params.toString()}`;
        const response = await api.get(url);
        return response.data;
    }
};