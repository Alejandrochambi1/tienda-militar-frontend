import { useState, useCallback } from 'react';
import { ventaApi } from '../api/ventaApi';

export const useVentas = () => {
  const [carrito, setCarrito] = useState([]);
  const [productosEncontrados, setProductosEncontrados] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [ultimaVenta, setUltimaVenta] = useState(null);

  // Buscar productos
  const buscarProductos = useCallback(async (query) => {
    if (!query || query.length < 2) {
      setProductosEncontrados([]);
      return [];
    }
    
    setLoading(true);
    setError(null);
    try {
      const data = await ventaApi.buscarProducto(query);
      setProductosEncontrados(data);
      return data;
    } catch (err) {
      setError(err?.response?.data?.message || err.message);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Agregar al carrito
  const agregarAlCarrito = useCallback((producto, cantidad = 1) => {
    setCarrito(prev => {
      const existente = prev.find(item => item.id === producto.id);
      
      if (existente) {
        // Validar stock
        if (existente.cantidad + cantidad > producto.cantidad) {
          setError(`Stock insuficiente. Solo hay ${producto.cantidad} unidades.`);
          return prev;
        }
        
        return prev.map(item =>
          item.id === producto.id
            ? { ...item, cantidad: item.cantidad + cantidad }
            : item
        );
      }
      
      // Validar stock mínimo
      if (cantidad > producto.cantidad) {
        setError(`Stock insuficiente. Solo hay ${producto.cantidad} unidades.`);
        return prev;
      }
      
      return [...prev, { ...producto, cantidad }];
    });
    setError(null);
  }, []);

  // Modificar cantidad en carrito
  const modificarCantidad = useCallback((id, delta, stockDisponible) => {
    setCarrito(prev => {
      const item = prev.find(i => i.id === id);
      if (!item) return prev;
      
      const nuevaCantidad = item.cantidad + delta;
      
      if (nuevaCantidad <= 0) {
        return prev.filter(i => i.id !== id);
      }
      
      if (nuevaCantidad > stockDisponible) {
        setError(`Stock insuficiente. Solo hay ${stockDisponible} unidades.`);
        return prev;
      }
      
      setError(null);
      return prev.map(i =>
        i.id === id ? { ...i, cantidad: nuevaCantidad } : i
      );
    });
  }, []);

  // Eliminar del carrito
  const eliminarDelCarrito = useCallback((id) => {
    setCarrito(prev => prev.filter(item => item.id !== id));
  }, []);

  // Vaciar carrito
  const vaciarCarrito = useCallback(() => {
    setCarrito([]);
  }, []);

  // Calcular totales
  const calcularTotales = useCallback(() => {
    const subtotal = carrito.reduce((acc, item) => acc + (item.precioNormal * item.cantidad), 0);
    const cantidadTotal = carrito.reduce((acc, item) => acc + item.cantidad, 0);
    return { subtotal, cantidadTotal };
  }, [carrito]);

  // Crear venta
  const crearVenta = useCallback(async (tipoFactura, nit = null, clienteId = null) => {
    if (carrito.length === 0) {
      setError('El carrito está vacío');
      return null;
    }

    setLoading(true);
    setError(null);
    
    try {
      const payload = {
        ClienteId: clienteId,
        TipoFactura: tipoFactura === 'conFactura' ? 1 : 2, // 1: ConFactura, 2: SinFactura
        NIT: tipoFactura === 'conFactura' ? nit : null,
        Detalles: carrito.map(item => ({
          ProductoVarianteId: item.id,
          Cantidad: item.cantidad
        }))
      };
      
      const response = await ventaApi.crearVenta(payload);
      setUltimaVenta(response);
      vaciarCarrito();
      return response;
    } catch (err) {
      setError(err?.response?.data?.message || err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, [carrito, vaciarCarrito]);

  // Cerrar caja
  const cerrarCaja = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await ventaApi.cerrarCaja();
      return response;
    } catch (err) {
      setError(err?.response?.data?.message || err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const { subtotal, cantidadTotal } = calcularTotales();

  return {
    // Estados
    carrito,
    productosEncontrados,
    loading,
    error,
    ultimaVenta,
    subtotal,
    cantidadTotal,
    // Funciones
    buscarProductos,
    agregarAlCarrito,
    modificarCantidad,
    eliminarDelCarrito,
    vaciarCarrito,
    crearVenta,
    cerrarCaja,
    clearError: () => setError(null)
  };
};