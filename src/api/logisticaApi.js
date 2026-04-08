import api from './axiosConfig';

export const logisticaApi = {
  // ENCOMIENDAS (CENTRAL -> SUCURSAL)
  solicitarEncomienda: async (data) => {
    const response = await api.post('/Logistica/encomienda/solicitar', data);
    return response.data;
  },
  
  getPendientes: async () => {
    const response = await api.get('/Logistica/encomienda/pendientes');
    return response.data;
  },
  
  getMisPedidos: async () => {
    const response = await api.get('/Logistica/encomienda/mis-pedidos');
    return response.data;
  },
  
  getHistorialEncomiendas: async () => {
    const response = await api.get('/Logistica/encomienda/historial');
    return response.data;
  },
  
  tomarCargo: async (id) => {
    const response = await api.post(`/Logistica/encomienda/${id}/tomar-cargo`);
    return response.data;
  },
  
  despachar: async (data) => {
    const response = await api.post('/Logistica/encomienda/despachar', data);
    return response.data;
  },
  
  recepcion: async (id) => {
    const response = await api.post(`/Logistica/encomienda/${id}/confirmar-recepcion`);
    return response.data;
  },
  
  // Productos para solicitar
  getProductosCriticos: async () => {
    const response = await api.get('/Logistica/productos-criticos');
    return response.data;
  },
  
  getCatalogoCompleto: async () => {
    const response = await api.get('/Logistica/catalogo-completo');
    return response.data;
  },
  
  // TRASPASOS
  solicitarTraspaso: async (data) => {
    const response = await api.post('/Logistica/traspaso/solicitar', data);
    return response.data;
  },
  
  getTraspasosZona: async () => {
    const response = await api.get('/Logistica/traspaso/pendientes-zona');
    return response.data;
  },
  
  despacharTraspaso: async (id, data) => {
    const response = await api.post(`/Logistica/traspaso/${id}/despachar`, data);
    return response.data;
  },
  
  confirmarTraspaso: async (id) => {
    const response = await api.post(`/Logistica/traspaso/${id}/confirmar-recepcion`);
    return response.data;
  },
  
  getTraspasosEnviados: async () => {
    const response = await api.get('/Logistica/traspaso/enviados');
    return response.data;
  },
  
  getTraspasosRecibidos: async () => {
    const response = await api.get('/Logistica/traspaso/recibidos');
    return response.data;
  },
  
  // INVENTARIO LOCAL
  getMiStock: async () => {
    const response = await api.get('/Logistica/mi-stock-local');
    return response.data;
  },
  
  getNovedades: async () => {
    const response = await api.get('/Logistica/catalogo-novedades');
    return response.data;
  }
};