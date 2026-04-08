import { useState, useCallback, useEffect } from 'react';
import { atributosApi } from '../api/atributosApi';

export const useAtributos = () => {
  const [categorias, setCategorias] = useState([]);
  const [marcas, setMarcas] = useState([]);
  const [tallas, setTallas] = useState([]);
  const [colores, setColores] = useState([]);
  const [descuentos, setDescuentos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedCategoria, setSelectedCategoria] = useState(null);

  // Fetch todas las categorías
  const fetchCategorias = useCallback(async () => {
    try {
      const data = await atributosApi.getCategorias();
      setCategorias(data);
      return data;
    } catch (err) {
      setError(err?.response?.data?.message || err.message);
      return [];
    }
  }, []);

  // Fetch colores globales
  const fetchColores = useCallback(async () => {
    try {
      const data = await atributosApi.getColores();
      setColores(data);
      return data;
    } catch (err) {
      setError(err?.response?.data?.message || err.message);
      return [];
    }
  }, []);

  // Fetch descuentos (solo Admin)
  const fetchDescuentos = useCallback(async () => {
    try {
      const data = await atributosApi.getDescuentos();
      setDescuentos(data);
      return data;
    } catch (err) {
      // No mostrar error para no-admins, solo retornar array vacío
      setDescuentos([]);
      return [];
    }
  }, []);

  // Fetch marcas por categoría
  const fetchMarcasPorCategoria = useCallback(async (categoriaId) => {
    if (!categoriaId) return [];
    try {
      const data = await atributosApi.getMarcasPorCategoria(categoriaId);
      setMarcas(data);
      return data;
    } catch (err) {
      setError(err?.response?.data?.message || err.message);
      return [];
    }
  }, []);

  // Fetch tallas por categoría
  const fetchTallasPorCategoria = useCallback(async (categoriaId) => {
    if (!categoriaId) return [];
    try {
      const data = await atributosApi.getTallasPorCategoria(categoriaId);
      setTallas(data);
      return data;
    } catch (err) {
      setError(err?.response?.data?.message || err.message);
      return [];
    }
  }, []);

  // Fetch todos los atributos globales
  const fetchGlobalAttributes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await Promise.all([
        fetchCategorias(),
        fetchColores(),
        fetchDescuentos()
      ]);
    } catch (err) {
      setError(err?.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  }, [fetchCategorias, fetchColores, fetchDescuentos]);

  // Cargar atributos al montar el componente
  useEffect(() => {
    fetchGlobalAttributes();
  }, [fetchGlobalAttributes]);

  // Limpiar error
  const clearError = useCallback(() => setError(null), []);

  return {
    // Estados
    categorias,
    marcas,
    tallas,
    colores,
    descuentos,
    loading,
    error,
    selectedCategoria,
    // Setters
    setSelectedCategoria,
    // Funciones
    fetchCategorias,
    fetchMarcasPorCategoria,
    fetchTallasPorCategoria,
    fetchColores,
    fetchDescuentos,
    fetchGlobalAttributes,
    clearError
  };
};