import { useState, useCallback, useEffect } from 'react';
import { productoApi } from '../api/productoApi';

export const useProductos = () => {
  const [productos, setProductos] = useState([]);
  const [productoActual, setProductoActual] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);

  // Obtener listado de productos (Admin/Superior)
  const fetchProductos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await productoApi.getAdminListado();
      setProductos(data);
      setTotal(data.length);
    } catch (err) {
      setError(err?.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Obtener producto por ID
  const fetchProductoById = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    try {
      const data = await productoApi.getProductoById(id);
      setProductoActual(data);
      return data;
    } catch (err) {
      setError(err?.response?.data?.message || err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // Crear producto
  const createProducto = useCallback(async (data) => {
    setLoading(true);
    setError(null);
    try {
      const response = await productoApi.crear(data);
      await fetchProductos(); // Refrescar lista
      return response;
    } catch (err) {
      setError(err?.response?.data?.message || err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchProductos]);

  // Actualizar producto
  const updateProducto = useCallback(async (id, data) => {
    setLoading(true);
    setError(null);
    try {
      const response = await productoApi.update(id, data);
      await fetchProductos();
      if (productoActual?.id === id) {
        await fetchProductoById(id);
      }
      return response;
    } catch (err) {
      setError(err?.response?.data?.message || err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchProductos, fetchProductoById, productoActual]);

  // Actualizar precios globales
  const actualizarPrecios = useCallback(async (items) => {
    setLoading(true);
    setError(null);
    try {
      const response = await productoApi.actualizarPrecios(items);
      await fetchProductos();
      return response;
    } catch (err) {
      setError(err?.response?.data?.message || err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchProductos]);

  // Toggle mostrar en web
  const toggleMostrarEnWeb = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    try {
      const response = await productoApi.toggleMostrarEnWeb(id);
      await fetchProductos();
      if (productoActual?.id === id) {
        setProductoActual(prev => ({ ...prev, mostrarEnWeb: response.mostrarEnWeb }));
      }
      return response;
    } catch (err) {
      setError(err?.response?.data?.message || err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchProductos, productoActual]);

  // Eliminar (descontinuar) producto
  const deleteProducto = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    try {
      const response = await productoApi.delete(id);
      await fetchProductos();
      if (productoActual?.id === id) {
        setProductoActual(null);
      }
      return response;
    } catch (err) {
      setError(err?.response?.data?.message || err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchProductos, productoActual]);

  // Limpiar error
  const clearError = useCallback(() => setError(null), []);

  // Cargar productos al montar
  useEffect(() => {
    fetchProductos();
  }, [fetchProductos]);

  return {
    // Estados
    productos,
    productoActual,
    loading,
    error,
    total,
    page,
    pageSize,
    // Funciones
    fetchProductos,
    fetchProductoById,
    createProducto,
    updateProducto,
    actualizarPrecios,
    toggleMostrarEnWeb,
    deleteProducto,
    clearError,
    setPage
  };
};