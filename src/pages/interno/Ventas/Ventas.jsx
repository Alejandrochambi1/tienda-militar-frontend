import React, { useState, useEffect, useCallback } from 'react';
import Table from '../../../components/ui/Table/Table';
import Button from '../../../components/ui/Button/Button';
import { useAuth } from '../../../context/AuthContext';
import { generarLibroActas } from '../../../utils/pdfGenerator';
import { logisticaApi } from '../../../api/logisticaApi';
import { productoApi } from '../../../api/productoApi';
import { ventaApi } from '../../../api/ventaApi';
import './Ventas.css';

const Ventas = () => {
  const { user, isAdmin, isSuperior } = useAuth();
  
  // Determinar si el usuario es de la central
  const esCentral = isAdmin() || isSuperior();
  
  const [carrito, setCarrito] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [tipoVenta, setTipoVenta] = useState('sinFactura');
  const [nit, setNit] = useState('');
  const [productosDisponibles, setProductosDisponibles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [procesando, setProcesando] = useState(false);
  const [cerrandoCaja, setCerrandoCaja] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  const showError = (msg) => {
    setErrorMsg(msg);
    setTimeout(() => setErrorMsg(''), 4000);
  };

  // Función para cargar stock según el rol (Central o Sucursal)
  const fetchStock = useCallback(async () => {
    setLoading(true);
    try {
      if (esCentral) {
        // Para la CENTRAL: obtener inventario central (CantidadCentral)
        const inventarioCentral = await productoApi.getAdminListado();
        const variantesConStock = [];
        
        inventarioCentral.forEach(producto => {
          producto.variantes.forEach(variante => {
            const stockActual = variante.cantidadCentral || 0;
            variantesConStock.push({
              id: variante.id,
              productoNombre: producto.nombre,
              color: variante.color,
              marca: variante.marca,
              talla: variante.talla,
              cantidad: stockActual,
              cantidadCritica: 5,
              precioNormal: variante.precioNormal,
              precioMayorista: variante.precioMayorista,
              cantidadMinimaMayorista: variante.cantidadMinimaMayorista,
              esCritico: stockActual <= 5 && stockActual > 0,
              esAgotado: stockActual === 0,
              esCentral: true
            });
          });
        });
        setProductosDisponibles(variantesConStock);
        console.log('Stock central actualizado:', variantesConStock.filter(p => p.cantidad > 0).length, 'productos con stock');
      } else {
        // Para sucursales normales: obtener stock local
        const data = await logisticaApi.getMiStock();
        const productosConStock = (data || []).map(item => ({
          ...item,
          esAgotado: item.cantidad === 0
        }));
        setProductosDisponibles(productosConStock);
        console.log('Stock local actualizado:', productosConStock.filter(p => p.cantidad > 0).length, 'productos con stock');
      }
    } catch (error) {
      console.error("Error fetching stock:", error);
      showError('Error al cargar el inventario');
    } finally {
      setLoading(false);
    }
  }, [esCentral]);

  // Efecto para recargar stock cuando cambia el trigger
  useEffect(() => {
    fetchStock();
  }, [fetchStock, refreshTrigger]);

  const calcularSubtotal = () => {
    return carrito.reduce((acc, item) => acc + (item.precioFinal * item.cantidad), 0);
  };

  const total = calcularSubtotal();

  const agregarAlCarrito = (producto) => {
    if (producto.cantidad === 0) {
      showError('Producto sin stock disponible');
      return;
    }
    
    const existe = carrito.find(p => p.id === producto.id);
    
    if (existe) {
      if (existe.cantidad < producto.cantidad) {
        let precioFinal = producto.precioNormal;
        const nuevaCantidad = existe.cantidad + 1;
        
        if (producto.precioMayorista && nuevaCantidad >= (producto.cantidadMinimaMayorista || 999)) {
          precioFinal = producto.precioMayorista;
        }
        
        setCarrito(carrito.map(p => 
          p.id === producto.id ? { ...p, cantidad: nuevaCantidad, precioFinal } : p
        ));
      } else {
        showError(`Stock insuficiente. Solo hay ${producto.cantidad} unidades disponibles.`);
      }
    } else {
      let precioFinal = producto.precioNormal;
      if (producto.precioMayorista && 1 >= (producto.cantidadMinimaMayorista || 999)) {
        precioFinal = producto.precioMayorista;
      }
      setCarrito([...carrito, { 
        ...producto, 
        cantidad: 1, 
        precioFinal,
        stockOriginal: producto.cantidad 
      }]);
    }
  };

  const modificarCantidad = (id, delta) => {
    const productoCarrito = carrito.find(p => p.id === id);
    if (!productoCarrito) return;
    
    const referencia = productosDisponibles.find(p => p.id === id);
    const nuevaCantidad = productoCarrito.cantidad + delta;
    
    if (nuevaCantidad <= 0) {
      setCarrito(carrito.filter(p => p.id !== id));
      return;
    }

    if (referencia && nuevaCantidad > referencia.cantidad) {
      showError(`Stock insuficiente. Solo hay ${referencia.cantidad} unidades.`);
      return;
    }

    let precioFinal = productoCarrito.precioNormal;
    if (productoCarrito.precioMayorista && nuevaCantidad >= (productoCarrito.cantidadMinimaMayorista || 999)) {
      precioFinal = productoCarrito.precioMayorista;
    }

    setCarrito(carrito.map(p => 
      p.id === id ? { ...p, cantidad: nuevaCantidad, precioFinal } : p
    ));
  };

  const eliminarDelCarrito = (id) => {
    setCarrito(carrito.filter(p => p.id !== id));
  };

  const vaciarCarrito = () => {
    if (carrito.length > 0 && window.confirm('Vaciar carrito?')) {
      setCarrito([]);
    }
  };

  const finalizarVenta = async () => {
    if (carrito.length === 0) {
      showError('El carrito esta vacio');
      return;
    }

    if (tipoVenta === 'conFactura' && !nit) {
      showError('Ingrese el NIT para la factura');
      return;
    }

    setProcesando(true);
    try {
      const payload = {
        ClienteId: null,
        TipoFactura: tipoVenta === 'conFactura' ? 1 : 2,
        NIT: tipoVenta === 'conFactura' ? nit : null,
        Detalles: carrito.map(p => ({
          ProductoVarianteId: p.id,
          Cantidad: p.cantidad
        }))
      };

      console.log('Enviando venta:', payload);
      
      const resp = await ventaApi.crearVenta(payload);
      
      let mensaje = `VENTA REGISTRADA CON EXITO\n`;
      mensaje += `Total: ${resp.total} Bs.\n`;
      mensaje += `Descuento aplicado: ${resp.descuentoAplicado} Bs.\n`;
      mensaje += `Vendedor: ${resp.vendedor}\n`;
      
      if (esCentral) {
        mensaje += `\nStock central actualizado.`;
      } else {
        mensaje += `\nStock local actualizado.`;
      }
      
      showSuccess(mensaje);
      
      // Vaciar carrito
      setCarrito([]);
      setNit('');
      
      // Forzar recarga de stock con un trigger
      setRefreshTrigger(prev => prev + 1);
      
    } catch (error) {
      console.error('Error al finalizar venta:', error);
      const errorMessage = error.response?.data?.message || error.response?.data?.title || error.message || 'Error al registrar la venta';
      showError(errorMessage);
    } finally {
      setProcesando(false);
    }
  };

  const handleCierreCaja = async () => {
    if (!window.confirm('Cerrar caja?\n\nEsta accion generara el Libro de Actas del dia.')) return;
    
    setCerrandoCaja(true);
    try {
        const resp = await ventaApi.cerrarCaja();
        
        // Obtener las ventas reales del dia para el PDF
        // Primero necesitamos obtener las ventas de la sucursal actual
        let ventasReales = [];
        
        try {
            // Intentar obtener ventas del dia desde el backend
            const hoy = new Date().toISOString().split('T')[0];
            const reporte = await ventaApi.getReportePorSucursal(
                user?.sucursalId || user?.sucursal?.id,
                hoy,
                hoy
            );
            
            if (reporte && reporte.ventas && reporte.ventas.length > 0) {
                ventasReales = reporte.ventas.map(venta => ({
                    hora: new Date(venta.fechaVenta).toLocaleTimeString(),
                    empleado: venta.empleado || 'Sistema',
                    productos: `${venta.cantidadProductos || 1} producto(s)`,
                    cantidad: 1,
                    descuento: venta.descuento || 0,
                    total: venta.montoFinal || venta.total || 0
                }));
            }
        } catch (e) {
            console.warn('No se pudieron obtener las ventas del dia:', e);
        }
        
        // Si no se pudieron obtener ventas reales, usar la respuesta del cierre
        if (ventasReales.length === 0 && resp.cantidadVentas > 0) {
            ventasReales = [{
                hora: new Date().toLocaleTimeString(),
                empleado: `${user?.nombre || ''} ${user?.apellido || ''}`,
                productos: `Cierre diario - ${resp.cantidadVentas} ventas`,
                cantidad: resp.cantidadVentas,
                descuento: 0,
                total: resp.totalVendido
            }];
        }
        
        if (ventasReales.length === 0) {
            showError('No hay ventas registradas para generar el Libro de Actas');
            setCerrandoCaja(false);
            return;
        }
        
        const nombreSucursal = esCentral 
            ? 'CENTRAL COCHABAMBA' 
            : (user?.sucursal?.nombre || 'Sucursal');
        
        generarLibroActas(ventasReales, { 
            nombre: nombreSucursal, 
            encargado: `${user?.nombre || ''} ${user?.apellido || ''}`,
            total: resp.totalVendido || ventasReales.reduce((sum, v) => sum + v.total, 0)
        });
        
        showSuccess(`Caja cerrada correctamente!\nTotal vendido: ${resp.totalVendido || 0} Bs.\nCantidad de ventas: ${resp.cantidadVentas || 0}`);
        
        // Forzar recarga de stock
        setRefreshTrigger(prev => prev + 1);
        
      } catch (error) {
          console.error('Error al cerrar caja:', error);
          const errorMessage = error.response?.data?.message || error.response?.data?.title || error.message || 'Error al cerrar caja';
          showError(errorMessage);
      } finally {
          setCerrandoCaja(false);
      }
  };
  // Filtrar productos por búsqueda
  const resultados = busqueda 
    ? productosDisponibles.filter(p => 
        (p.productoNombre || p.nombre || '').toLowerCase().includes(busqueda.toLowerCase())
      )
    : productosDisponibles;

  const puedeCerrarCaja = user?.role !== 'Vendedor';

  const tituloVentas = esCentral ? 'PUNTO DE VENTA - CENTRAL' : 'PUNTO DE VENTA - SUCURSAL';
  const subtituloVentas = esCentral 
    ? 'Registre ventas del inventario central'
    : 'Registre ventas de su sucursal';

  // Calcular resumen de stock
  const productosConStock = productosDisponibles.filter(p => p.cantidad > 0).length;
  const productosCriticos = productosDisponibles.filter(p => p.esCritico && p.cantidad > 0).length;
  const productosAgotados = productosDisponibles.filter(p => p.cantidad === 0).length;

  return (
    <div className="ventas-container">
      <div className="ventas-header">
        <div>
          <h1>{tituloVentas}</h1>
          <p>{subtituloVentas}</p>
          <div className="sucursal-info">
            <strong>Ubicacion:</strong> {esCentral ? 'CENTRAL COCHABAMBA' : (user?.sucursal?.nombre || 'Cargando...')}
          </div>
          <div className="stock-resumen">
            <span className="stock-resumen-item disponible">Disponibles: {productosConStock}</span>
            <span className="stock-resumen-item critico">Criticos: {productosCriticos}</span>
            <span className="stock-resumen-item agotado">Agotados: {productosAgotados}</span>
          </div>
        </div>
        {puedeCerrarCaja && (
          <Button variant="danger" onClick={handleCierreCaja} loading={cerrandoCaja} disabled={cerrandoCaja}>
            CERRAR CAJA
          </Button>
        )}
      </div>

      {successMsg && (
        <div className="alert-success">
          <div className="alert-icon">✓</div>
          <div className="alert-message">{successMsg}</div>
        </div>
      )}
      {errorMsg && (
        <div className="alert-error">
          <div className="alert-icon">!</div>
          <div className="alert-message">{errorMsg}</div>
        </div>
      )}

      <div className="ventas-grid">
        {/* Panel izquierdo - Buscador y productos */}
        <div className="productos-panel">
          <div className="buscador-section">
            <h3>BUSCADOR DE PRODUCTOS</h3>
            <input 
              type="text" 
              placeholder="Buscar por nombre, marca o color..." 
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="buscador-input"
            />
            <div className="resultados-info">
              {resultados.length} producto(s) encontrado(s)
              {busqueda && resultados.length === 0 && ' - No hay coincidencias'}
            </div>
          </div>

          {loading ? (
            <div className="loading-products">
              <div className="spinner-small"></div>
              <p>Cargando inventario...</p>
            </div>
          ) : resultados.length === 0 ? (
            <div className="empty-products">
              <div className="empty-icon">📦</div>
              <p>No hay productos disponibles</p>
              {!busqueda && !esCentral && <p className="empty-hint">Solicite productos a la central</p>}
              {!busqueda && esCentral && <p className="empty-hint">Agregue productos al inventario</p>}
            </div>
          ) : (
            <div className="productos-tabla-wrapper">
              <Table 
                headers={['PRODUCTO', 'DETALLES', 'STOCK', 'PRECIO', '']}
                data={resultados}
                keyExtractor={(item) => item.id}
                renderRow={(item, idx) => (
                  <tr key={item.id} className={item.cantidad === 0 ? 'sin-stock-row' : ''}>
                    <td className="producto-nombre-cell">
                      <strong>{item.productoNombre || item.nombre}</strong>
                    </td>
                    <td className="producto-detalles-cell">
                      <div>Color: {item.color || 'N/A'}</div>
                      <div>Talla: {item.talla || 'ST'}</div>
                      <div>Marca: {item.marca || 'N/A'}</div>
                    </td>
                    <td className={`producto-stock-cell ${item.esCritico ? 'stock-critico' : ''} ${item.cantidad === 0 ? 'sin-stock' : ''}`}>
                      <span className="stock-numero">{item.cantidad}</span>
                      <span className="stock-unidad">uds.</span>
                      {item.esCritico && item.cantidad > 0 && <span className="critico-label">CRITICO</span>}
                      {item.cantidad === 0 && <span className="agotado-label">AGOTADO</span>}
                    </td>
                    <td className="producto-precio-cell">
                      <span className="precio-numero">{item.precioNormal}</span>
                      <span className="precio-unidad">Bs.</span>
                    </td>
                    <td className="producto-accion-cell">
                      <Button 
                        size="sm" 
                        variant="primary" 
                        onClick={() => agregarAlCarrito(item)}
                        disabled={item.cantidad === 0}
                      >
                        AGREGAR
                      </Button>
                    </td>
                  </tr>
                )}
              />
            </div>
          )}
        </div>

        {/* Panel derecho - Carrito */}
        <div className="carrito-panel">
          <div className="carrito-header">
            <h3>CARRITO DE COMPRA</h3>
            {carrito.length > 0 && (
              <Button size="sm" variant="secondary" onClick={vaciarCarrito}>
                VACIAR
              </Button>
            )}
          </div>
          
          <div className="tipo-venta-selector">
            <label>TIPO DE VENTA</label>
            <select value={tipoVenta} onChange={(e) => setTipoVenta(e.target.value)}>
              <option value="sinFactura">SIN FACTURA - CON DESCUENTO</option>
              <option value="conFactura">CON FACTURA - SIN DESCUENTO</option>
            </select>
          </div>

          {tipoVenta === 'conFactura' && (
            <div className="nit-field">
              <label>NIT / CI</label>
              <input
                type="text"
                value={nit}
                onChange={(e) => setNit(e.target.value)}
                placeholder="Ingrese NIT o CI"
              />
            </div>
          )}

          <div className="carrito-items">
            {carrito.length === 0 ? (
              <div className="carrito-vacio">
                <div className="vacio-icon">🛒</div>
                <p>Carrito vacio</p>
                <p className="vacio-hint">Agregue productos</p>
              </div>
            ) : (
              <div className="items-lista">
                {carrito.map(item => (
                  <div key={item.id} className="carrito-item">
                    <div className="item-info">
                      <div className="item-nombre">{item.productoNombre || item.nombre}</div>
                      <div className="item-detalles">
                        <span>{item.color && `Color: ${item.color}`}</span>
                        <span>{item.talla && `Talla: ${item.talla}`}</span>
                      </div>
                      <div className="item-precio">{item.precioFinal} Bs. c/u</div>
                    </div>
                    <div className="item-cantidad-control">
                      <button 
                        className="cantidad-btn" 
                        onClick={() => modificarCantidad(item.id, -1)}
                        disabled={item.cantidad <= 1}
                      >
                        -
                      </button>
                      <span className="cantidad-numero">{item.cantidad}</span>
                      <button 
                        className="cantidad-btn" 
                        onClick={() => modificarCantidad(item.id, 1)}
                        disabled={item.cantidad >= item.stockOriginal}
                      >
                        +
                      </button>
                      <button 
                        className="item-eliminar"
                        onClick={() => eliminarDelCarrito(item.id)}
                      >
                        ✕
                      </button>
                    </div>
                    <div className="item-subtotal">
                      {(item.precioFinal * item.cantidad).toFixed(2)} Bs.
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="carrito-resumen">
            {tipoVenta === 'sinFactura' && (
              <div className="descuento-info">
                <span>Descuento automatico por monto</span>
              </div>
            )}
            <div className="total-linea">
              <span>SUBTOTAL</span>
              <span className="total-monto">{total.toFixed(2)} Bs.</span>
            </div>
            {tipoVenta === 'sinFactura' && total >= 105 && (
              <div className="descuento-preview">
                <span>Descuento aproximado</span>
                <span>
                  {total >= 215 ? '15 Bs.' : total >= 160 ? '10 Bs.' : total >= 105 ? '5 Bs.' : '0 Bs.'}
                </span>
              </div>
            )}
            <div className="total-final">
              <span>TOTAL A PAGAR</span>
              <span className="total-final-monto">
                {tipoVenta === 'sinFactura' 
                  ? (total - (total >= 215 ? 15 : total >= 160 ? 10 : total >= 105 ? 5 : 0)).toFixed(2)
                  : total.toFixed(2)} Bs.
              </span>
            </div>
            
            <Button 
              variant="primary" 
              onClick={finalizarVenta} 
              loading={procesando} 
              disabled={procesando || carrito.length === 0}
              fullWidth
            >
              FINALIZAR VENTA
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Ventas;