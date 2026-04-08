import { useState, useCallback, useEffect } from 'react';
import { logisticaApi } from '../api/logisticaApi';

export const useStockLocal = () => {
  const [stockLocal, setStockLocal] = useState([]);
  const [novedades, setNovedades] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Obtener stock local de la sucursal
  const fetchMiStock = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await logisticaApi.getMiStock();
      setStockLocal(data);
      return data;
    } catch (err) {
      setError(err?.response?.data?.message || err.message);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Obtener novedades (productos que no tengo)
  const fetchNovedades = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await logisticaApi.getNovedades();
      setNovedades(data);
      return data;
    } catch (err) {
      setError(err?.response?.data?.message || err.message);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Obtener productos críticos (stock < cantidadCritica)
  const getProductosCriticos = useCallback(() => {
    return stockLocal.filter(item => item.esCritico || item.cantidad <= item.cantidadCritica);
  }, [stockLocal]);

  // Obtener stock por producto
  const getStockByProductoId = useCallback((productoId) => {
    return stockLocal.find(item => item.id === productoId);
  }, [stockLocal]);

  // Cargar datos al montar
  useEffect(() => {
    fetchMiStock();
    fetchNovedades();
  }, [fetchMiStock, fetchNovedades]);

  return {
    stockLocal,
    novedades,
    loading,
    error,
    productosCriticos: getProductosCriticos(),
    fetchMiStock,
    fetchNovedades,
    getStockByProductoId,
    clearError: () => setError(null)
  };
};