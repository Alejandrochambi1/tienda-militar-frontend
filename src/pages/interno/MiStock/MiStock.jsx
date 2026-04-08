import React, { useState, useEffect, useCallback } from 'react';
import Tabs from '../../../components/ui/Tabs/Tabs';
import Button from '../../../components/ui/Button/Button';
import Modal from '../../../components/ui/Modal/Modal';
import { logisticaApi } from '../../../api/logisticaApi';
import { productoApi } from '../../../api/productoApi';
import { sucursalApi } from '../../../api/sucursalApi';
import { useAuth } from '../../../context/AuthContext';
import './MiStock.css';

const MiStock = () => {
  const { user, isAdmin, isSuperior } = useAuth();
  
  const esCentral = isAdmin() || isSuperior();
  
  const [stockLocal, setStockLocal] = useState([]);
  const [stockCentral, setStockCentral] = useState([]);
  const [novedades, setNovedades] = useState([]);
  const [catalogoCompleto, setCatalogoCompleto] = useState([]);
  const [productosAgotados, setProductosAgotados] = useState([]);
  const [productosCriticos, setProductosCriticos] = useState([]);
  const [productosNormales, setProductosNormales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProducto, setSelectedProducto] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [cantidadPedido, setCantidadPedido] = useState(1);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [sucursalNombre, setSucursalNombre] = useState('');

  const fetchSucursalNombre = useCallback(async () => {
    try {
      const sucursales = await sucursalApi.getTodas();
      const miSucursal = sucursales.find(s => s.id === user?.sucursalId);
      if (miSucursal) {
        setSucursalNombre(miSucursal.nombre);
      } else if (esCentral) {
        setSucursalNombre('CENTRAL COCHABAMBA');
      } else {
        setSucursalNombre('Sucursal no especificada');
      }
    } catch (error) {
      console.error('Error obteniendo sucursal:', error);
      if (esCentral) {
        setSucursalNombre('CENTRAL COCHABAMBA');
      } else {
        setSucursalNombre('Sucursal no especificada');
      }
    }
  }, [user?.sucursalId, esCentral]);

  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const showError = (msg) => {
    setErrorMsg(msg);
    setTimeout(() => setErrorMsg(''), 3000);
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      if (esCentral) {
        const inventarioCentral = await productoApi.getAdminListado();
        const variantes = [];
        inventarioCentral.forEach(producto => {
          producto.variantes.forEach(variante => {
            variantes.push({
              id: variante.id,
              productoNombre: producto.nombre,
              color: variante.color,
              marca: variante.marca,
              talla: variante.talla,
              cantidad: variante.cantidadCentral || 0,
              cantidadCritica: 5,
              precioNormal: variante.precioNormal,
              esCritico: (variante.cantidadCentral || 0) <= 5 && (variante.cantidadCentral || 0) > 0,
              esAgotado: (variante.cantidadCentral || 0) === 0,
              imagenUrl: producto.imagenUrl
            });
          });
        });
        setStockCentral(variantes);
        setStockLocal([]);
        setNovedades([]);
        setCatalogoCompleto([]);
      } else {
        const stockData = await logisticaApi.getMiStock();
        setStockLocal(stockData || []);
        
        // Intentar obtener catalogo completo, si falla usar getNovedades
        let catalogo = [];
        try {
          catalogo = await logisticaApi.getCatalogoCompleto();
          console.log('Catalogo completo cargado:', catalogo.length);
        } catch (catalogoError) {
          console.warn('Error cargando catalogo completo, usando novedades:', catalogoError);
          try {
            const novedadesTemp = await logisticaApi.getNovedades();
            catalogo = novedadesTemp || [];
            console.log('Novedades cargadas:', catalogo.length);
          } catch (novedadesError) {
            console.error('Error cargando novedades:', novedadesError);
            catalogo = [];
          }
        }
        
        setCatalogoCompleto(catalogo || []);
        
        const idsEnStock = (stockData || []).map(item => item.id);
        const novedadesData = (catalogo || []).filter(item => !idsEnStock.includes(item.id));
        setNovedades(novedadesData);
        
        const agotados = (stockData || []).filter(item => item.cantidad === 0);
        const criticos = (stockData || []).filter(item => item.cantidad > 0 && item.cantidad <= (item.cantidadCritica || 5));
        const normales = (stockData || []).filter(item => item.cantidad > (item.cantidadCritica || 5));
        
        setProductosAgotados(agotados);
        setProductosCriticos(criticos);
        setProductosNormales(normales);
        
        setStockCentral([]);
      }
    } catch (error) {
      console.error("Error fetching stock data:", error);
      showError('Error al cargar los datos de stock');
    } finally {
      setLoading(false);
    }
  }, [esCentral]);

  useEffect(() => {
    fetchSucursalNombre();
    fetchData();
  }, [fetchSucursalNombre, fetchData]);

  const abrirModalPedido = (producto) => {
    setSelectedProducto(producto);
    setCantidadPedido(1);
    setModalOpen(true);
  };

  const solicitarPedido = async () => {
    if (!selectedProducto) return;
    if (cantidadPedido <= 0) {
      showError('La cantidad debe ser mayor a 0');
      return;
    }

    setEnviando(true);
    try {
      const payload = {
        Detalles: [{
          ProductoVarianteId: selectedProducto.id || selectedProducto.productoVarianteId,
          Cantidad: cantidadPedido
        }]
      };
      
      await logisticaApi.solicitarEncomienda(payload);
      showSuccess(`Solicitud enviada: ${cantidadPedido} unidad(es) de ${selectedProducto.productoNombre || selectedProducto.nombre}`);
      setModalOpen(false);
      fetchData();
    } catch(error) {
      console.error("Error al solicitar pedido:", error);
      showError(error?.response?.data?.message || 'Error al procesar la solicitud');
    } finally {
      setEnviando(false);
    }
  };

  const NovedadCard = ({ item, onSolicitar }) => (
    <div className="novedad-card">
      <div className="novedad-card-image">
        {item.imagenUrl ? (
          <img src={item.imagenUrl} alt={item.nombre} />
        ) : (
          <div className="novedad-card-image-placeholder">N</div>
        )}
        <span className="novedad-badge">Nuevo Producto</span>
      </div>
      <div className="novedad-card-info">
        <h4 className="novedad-card-title">{item.nombre}</h4>
        <p className="novedad-card-descripcion">{item.descripcion?.substring(0, 80)}...</p>
        <div className="novedad-card-details">
          <span className="detail-badge">Color: {item.color || 'N/A'}</span>
          <span className="detail-badge">Marca: {item.marca || 'N/A'}</span>
          <span className="detail-badge">Talla: {item.talla || 'Unica'}</span>
        </div>
        <div className="novedad-card-price">Bs. {item.precio}</div>
        <div className="novedad-card-stock">
          <span className="stock-central">Stock Central: {item.stockCentral || 'Disponible'}</span>
        </div>
        <Button 
          size="sm" 
          variant="primary" 
          onClick={() => onSolicitar(item)}
          fullWidth
        >
          Solicitar a Central
        </Button>
      </div>
    </div>
  );

  const renderStockRow = (item) => {
    const isCritico = item.cantidad > 0 && item.cantidad <= (item.cantidadCritica || 5);
    const isAgotado = item.cantidad === 0;
    const porcentajeStock = Math.min((item.cantidad / ((item.cantidadCritica || 5) * 2)) * 100, 100);
    
    return (
      <tr key={item.id} className={isCritico ? 'critical-row' : isAgotado ? 'agotado-row' : ''}>
        <td className="producto-cell">
          <div className="producto-nombre">{item.productoNombre || item.nombre}</div>
        </td>
        <td className="detalles-cell">
          <div className="detalle-item">Color: {item.color || 'N/A'}</div>
          <div className="detalle-item">Talla: {item.talla || 'ST'}</div>
          <div className="detalle-item">Marca: {item.marca || 'N/A'}</div>
          <div className="detalle-item">Precio: {item.precioNormal} Bs.</div>
        </td>
        <td className="stock-cell">
          <div className="stock-info">
            <span className={`stock-cantidad ${isCritico ? 'stock-critico' : isAgotado ? 'stock-agotado' : ''}`}>
              {item.cantidad} unidades
            </span>
            <div className="stock-bar">
              <div 
                className={`stock-bar-fill ${isCritico ? 'bar-critico' : isAgotado ? 'bar-agotado' : 'bar-normal'}`}
                style={{ width: `${isAgotado ? 0 : porcentajeStock}%` }}
              />
            </div>
            <span className="stock-minimo">Minimo: {item.cantidadCritica || 5} uds.</span>
          </div>
        </td>
        <td className="estado-cell">
          <span className={`estado-badge ${isCritico ? 'estado-critico' : isAgotado ? 'estado-agotado' : 'estado-ok'}`}>
            {isAgotado ? 'Agotado' : isCritico ? 'Stock Critico' : 'Stock Optimo'}
          </span>
          {(isCritico || isAgotado) && (
            <div className="recomendacion">Se recomienda solicitar reposicion</div>
          )}
        </td>
        <td className="acciones-cell">
          <Button 
            size="sm" 
            variant={isCritico ? 'danger' : 'secondary'} 
            onClick={() => abrirModalPedido(item)}
          >
            Solicitar a Central
          </Button>
        </td>
      </tr>
    );
  };

  const StockLocalTable = () => {
    if (stockLocal.length === 0) {
      return (
        <div className="empty-state">
          <div className="empty-icon"></div>
          <p>No hay productos en el inventario local</p>
          <p className="empty-hint">Visite la pestaña Novedades para solicitar productos a la central</p>
        </div>
      );
    }

    return (
      <>
        <div className="stock-resumen">
          <div className="resumen-card">
            <div className="resumen-icon"></div>
            <div className="resumen-info">
              <span className="resumen-numero">{stockLocal.length}</span>
              <span className="resumen-label">Total Productos</span>
            </div>
          </div>
          <div className="resumen-card critico">
            <div className="resumen-icon"></div>
            <div className="resumen-info">
              <span className="resumen-numero">{productosCriticos.length}</span>
              <span className="resumen-label">Stock Critico</span>
            </div>
          </div>
          <div className="resumen-card agotado">
            <div className="resumen-icon"></div>
            <div className="resumen-info">
              <span className="resumen-numero">{productosAgotados.length}</span>
              <span className="resumen-label">Agotados</span>
            </div>
          </div>
          <div className="resumen-card disponible">
            <div className="resumen-icon"></div>
            <div className="resumen-info">
              <span className="resumen-numero">{productosNormales.length}</span>
              <span className="resumen-label">Disponibles</span>
            </div>
          </div>
        </div>

        <table className="stock-table">
          <thead>
            <tr>
              <th>Producto</th>
              <th>Detalles</th>
              <th>Stock Actual</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {stockLocal.map(item => renderStockRow(item))}
          </tbody>
        </table>
      </>
    );
  };

  const sucursalTabs = [
    {
      title: "Mi Stock Local",
      content: (
        <div className="stock-tab-content">
          <div className="stock-header">
            <h3>Inventario Fisico en Tienda Actual</h3>
            <p className="stock-subtitle">
              Sucursal: <strong>{sucursalNombre}</strong>
            </p>
            <p className="stock-info-text">El stock mostrado es el inventario fisico disponible para la venta en esta sucursal.</p>
          </div>
          
          {loading ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Cargando inventario local...</p>
            </div>
          ) : (
            <StockLocalTable />
          )}
        </div>
      )
    },
    {
      title: "Novedades - Productos Central",
      content: (
        <div className="novedades-tab-content">
          <div className="novedades-header">
            <h3>Productos Disponibles en la Central</h3>
            <p className="novedades-subtitle">
              Productos que aun no tiene en su tienda. Puede solicitarlos a la central para ampliar su inventario.
            </p>
            <p className="novedades-info">Al solicitar estos productos, se creara una encomienda que la central procesara.</p>
          </div>

          {loading ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Cargando catalogo de novedades...</p>
            </div>
          ) : novedades.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon"></div>
              <p>No hay novedades disponibles</p>
              <p className="empty-hint">Todos los productos ya estan en su inventario local. Revise la pestaña "Mi Stock Local" para ver productos criticos o agotados.</p>
            </div>
          ) : (
            <div className="novedades-grid">
              {novedades.map((item) => (
                <NovedadCard key={item.id} item={item} onSolicitar={abrirModalPedido} />
              ))}
            </div>
          )}
        </div>
      )
    }
  ];

  const centralTabs = [
    {
      title: "Inventario Central",
      content: (
        <div className="stock-tab-content">
          <div className="stock-header">
            <h3>Inventario del Almacen Central</h3>
            <p className="stock-subtitle">
              Sucursal: <strong>{sucursalNombre}</strong>
            </p>
            <p className="stock-info-text">Este es el stock fisico en el almacen central. Desde aqui se distribuye a todas las sucursales.</p>
          </div>
          
          {loading ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Cargando inventario central...</p>
            </div>
          ) : stockCentral.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">N</div>
              <p>No hay productos en el inventario central</p>
              <p className="empty-hint">Agregue productos desde la seccion Inventario Global</p>
            </div>
          ) : (
            <div className="products-grid central-grid">
              {stockCentral.map(item => {
                const isCritico = item.esCritico;
                const isAgotado = item.cantidad === 0;
                return (
                  <div key={item.id} className={`product-card ${isCritico ? 'critical-card' : isAgotado ? 'agotado-card' : ''}`}>
                    <div className="product-card-image">
                      {item.imagenUrl ? (
                        <img src={item.imagenUrl} alt={item.productoNombre} />
                      ) : (
                        <div className="product-card-image-placeholder">N</div>
                      )}
                      {isCritico && <span className="critico-badge">Stock Critico</span>}
                      {isAgotado && <span className="agotado-badge">Agotado</span>}
                    </div>
                    <div className="product-card-info">
                      <h4 className="product-card-title">{item.productoNombre}</h4>
                      <div className="product-card-details">
                        <span className="detail-badge">Color: {item.color || 'N/A'}</span>
                        <span className="detail-badge">Talla: {item.talla || 'ST'}</span>
                        <span className="detail-badge">Marca: {item.marca || 'N/A'}</span>
                      </div>
                      <div className="product-card-price">Bs. {item.precioNormal}</div>
                      <div className="product-card-stock">
                        <div className="stock-bar-container">
                          <div 
                            className={`stock-bar-fill ${isCritico ? 'bar-critico' : isAgotado ? 'bar-agotado' : 'bar-normal'}`}
                            style={{ width: `${Math.min((item.cantidad / 10) * 100, 100)}%` }}
                          />
                        </div>
                        <span className={`stock-quantity ${isCritico ? 'stock-critico' : isAgotado ? 'stock-agotado' : ''}`}>
                          {item.cantidad} unidades
                        </span>
                      </div>
                      <div className="central-actions">
                        <span className="info-text">Gestionar desde Inventario Global</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )
    }
  ];

  const tabsToShow = esCentral ? centralTabs : sucursalTabs;

  return (
    <div className="mistock-container">
      <div className="mistock-header">
        <h1>{esCentral ? 'Gestion de Inventario Central' : 'Gestion de Stock Local'}</h1>
        <p>
          {esCentral 
            ? 'Visualice el inventario del almacen central. Desde aqui se distribuye a todas las sucursales.'
            : 'Visualice y administre el inventario fisico de su sucursal. Solicite reposicion cuando sea necesario.'
          }
        </p>
      </div>

      {successMsg && <div className="alert-success">{successMsg}</div>}
      {errorMsg && <div className="alert-error">{errorMsg}</div>}

      <Tabs tabs={tabsToShow} />

      {!esCentral && (
        <Modal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          title="Solicitar Producto a Central"
          size="sm"
          footer={
            <div className="modal-buttons">
              <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancelar</Button>
              <Button variant="primary" onClick={solicitarPedido} loading={enviando} disabled={enviando}>
                Enviar Solicitud
              </Button>
            </div>
          }
        >
          {selectedProducto && (
            <div className="pedido-modal">
              <div className="producto-info-modal">
                <strong>{selectedProducto.productoNombre || selectedProducto.nombre}</strong>
                <div className="detalles-modal">
                  <span>Color: {selectedProducto.color || 'N/A'}</span>
                  <span>Talla: {selectedProducto.talla || 'ST'}</span>
                  <span>Marca: {selectedProducto.marca || 'N/A'}</span>
                  <span>Precio: {(selectedProducto.precioNormal || selectedProducto.precio)} Bs.</span>
                </div>
              </div>
              <div className="cantidad-field">
                <label>Cantidad a solicitar:</label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={cantidadPedido}
                  onChange={(e) => setCantidadPedido(Math.max(1, parseInt(e.target.value) || 1))}
                />
              </div>
              <div className="modal-nota">
                <strong>Nota:</strong> La solicitud sera procesada por el encargado de la central. 
                Recibira una notificacion cuando sea despachada. Al confirmar la recepcion, 
                el stock se sumara automaticamente a su inventario local.
              </div>
            </div>
          )}
        </Modal>
      )}
    </div>
  );
};

export default MiStock;