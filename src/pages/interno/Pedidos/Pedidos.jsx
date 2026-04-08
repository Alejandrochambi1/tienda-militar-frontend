import React, { useState, useEffect, useCallback } from 'react';
import Table from '../../../components/ui/Table/Table';
import Button from '../../../components/ui/Button/Button';
import Modal from '../../../components/ui/Modal/Modal';
import { logisticaApi } from '../../../api/logisticaApi';
import { useAuth } from '../../../context/AuthContext';
import './Pedidos.css';

const Pedidos = () => {
  const { user, isAdmin, isSuperior } = useAuth();
  
  const esCentral = isAdmin() || isSuperior();
  
  const [pedidos, setPedidos] = useState([]);
  const [historial, setHistorial] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingHistorial, setLoadingHistorial] = useState(false);
  const [selectedPedido, setSelectedPedido] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalHistorialOpen, setModalHistorialOpen] = useState(false);
  const [solicitudModalOpen, setSolicitudModalOpen] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmando, setConfirmando] = useState(false);
  const [enviandoSolicitud, setEnviandoSolicitud] = useState(false);
  const [activeTab, setActiveTab] = useState('activos');
  const [catalogoProductos, setCatalogoProductos] = useState([]);
  const [miStockLocal, setMiStockLocal] = useState([]);
  const [productFilter, setProductFilter] = useState('');
  const [cargandoCatalogo, setCargandoCatalogo] = useState(false);
  const [cargandoStock, setCargandoStock] = useState(false);
  
  const [solicitudForm, setSolicitudForm] = useState({
    productoVarianteId: '',
    cantidad: 1
  });
  const [solicitudItems, setSolicitudItems] = useState([]);

  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const showError = (msg) => {
    setErrorMsg(msg);
    setTimeout(() => setErrorMsg(''), 3000);
  };

  // Obtener catalogo completo de productos (todos los que la central tiene)
  const fetchCatalogoCompleto = useCallback(async () => {
    if (esCentral) return;
    setCargandoCatalogo(true);
    try {
      const data = await logisticaApi.getCatalogoCompleto();
      console.log('Catalogo completo:', data?.length || 0);
      setCatalogoProductos(data || []);
    } catch (error) {
      console.error('Error cargando catalogo:', error);
      // Si falla, intentar con getNovedades
      try {
        const novedades = await logisticaApi.getNovedades();
        setCatalogoProductos(novedades || []);
      } catch (e) {
        console.error('Error cargando novedades:', e);
      }
    } finally {
      setCargandoCatalogo(false);
    }
  }, [esCentral]);

  // Obtener mi stock local para saber qué productos ya tengo
  const fetchMiStockLocal = useCallback(async () => {
    if (esCentral) return;
    setCargandoStock(true);
    try {
      const data = await logisticaApi.getMiStock();
      setMiStockLocal(data || []);
    } catch (error) {
      console.error('Error cargando mi stock:', error);
    } finally {
      setCargandoStock(false);
    }
  }, [esCentral]);

  const fetchPedidos = useCallback(async () => {
    setLoading(true);
    try {
      let data;
      if (esCentral) {
        data = await logisticaApi.getPendientes();
        console.log('Pedidos pendientes (central):', data?.length || 0);
      } else {
        data = await logisticaApi.getMisPedidos();
        console.log('Mis pedidos (sucursal):', data?.length || 0);
        setHistorial(data.filter(p => p.estado === 'Recibido') || []);
      }
      setPedidos(data || []);
    } catch (error) {
      console.error('Error cargando pedidos:', error);
      showError('Error al cargar los pedidos');
    } finally {
      setLoading(false);
    }
  }, [esCentral]);

  const fetchHistorialCentral = useCallback(async () => {
    if (!esCentral) return;
    setLoadingHistorial(true);
    try {
      const data = await logisticaApi.getHistorialEncomiendas();
      console.log('Historial encomiendas:', data?.length || 0);
      setHistorial(data || []);
    } catch (error) {
      console.error('Error cargando historial:', error);
    } finally {
      setLoadingHistorial(false);
    }
  }, [esCentral]);

  useEffect(() => {
    fetchPedidos();
    if (esCentral) {
      fetchHistorialCentral();
    } else {
      fetchCatalogoCompleto();
      fetchMiStockLocal();
    }
  }, [fetchPedidos, fetchHistorialCentral, fetchCatalogoCompleto, fetchMiStockLocal, esCentral]);

  const openDetalle = (pedido) => {
    setSelectedPedido(pedido);
    setModalOpen(true);
  };

  const openHistorialDetalle = (pedido) => {
    setSelectedPedido(pedido);
    setModalHistorialOpen(true);
  };

  const handleConfirmarRecepcion = async (id, destino) => {
    if (!window.confirm(`Confirmar recepcion de productos para "${destino}"?\n\nAl confirmar, el stock se sumara automaticamente a su inventario local.`)) return;
    
    setConfirmando(true);
    try {
      await logisticaApi.recepcion(id);
      showSuccess(`Recepcion confirmada. Stock local actualizado.`);
      fetchPedidos();
      fetchMiStockLocal();
    } catch (error) {
      showError(error.response?.data?.message || 'Error al confirmar la recepcion');
    } finally {
      setConfirmando(false);
    }
  };

  const addSolicitudItem = () => {
    if (!solicitudForm.productoVarianteId) {
      showError('Seleccione un producto para solicitar');
      return;
    }

    const product = catalogoProductos.find(p => p.id === solicitudForm.productoVarianteId);
    if (!product) {
      showError('Producto no encontrado');
      return;
    }

    const cantidad = solicitudForm.cantidad;
    if (cantidad <= 0) {
      showError('La cantidad debe ser mayor a 0');
      return;
    }

    // Verificar si ya está en la lista
    setSolicitudItems(prev => {
      const exist = prev.find(item => item.id === product.id);
      if (exist) {
        return prev.map(item => 
          item.id === product.id 
            ? { ...item, cantidad: item.cantidad + cantidad } 
            : item
        );
      }
      return [...prev, { 
        id: product.id,
        productoNombre: product.nombre,
        color: product.color,
        marca: product.marca,
        talla: product.talla,
        precio: product.precio,
        stockCentral: product.stockCentral,
        cantidad 
      }];
    });

    setSolicitudForm({ productoVarianteId: '', cantidad: 1 });
    showSuccess('Producto agregado a la solicitud');
  };

  const removeSolicitudItem = (id) => {
    setSolicitudItems(prev => prev.filter(item => item.id !== id));
  };

  const handleSubmitSolicitud = async () => {
    if (solicitudItems.length === 0) {
      showError('Agregue al menos un producto a la solicitud');
      return;
    }

    if (!window.confirm(`Enviar solicitud a la Central con ${solicitudItems.length} productos?`)) return;

    setEnviandoSolicitud(true);
    try {
      const payload = {
        Detalles: solicitudItems.map(item => ({
          ProductoVarianteId: item.id,
          Cantidad: item.cantidad
        }))
      };
      await logisticaApi.solicitarEncomienda(payload);
      showSuccess(`Solicitud enviada a la Central. Espere la confirmacion.`);
      setSolicitudModalOpen(false);
      setSolicitudItems([]);
      setSolicitudForm({ productoVarianteId: '', cantidad: 1 });
      setProductFilter('');
      fetchPedidos();
    } catch (error) {
      console.error('Error al enviar solicitud:', error);
      showError(error.response?.data?.message || 'Error al generar la solicitud');
    } finally {
      setEnviandoSolicitud(false);
    }
  };

  const getEstadoColor = (estado) => {
    const estadoMap = {
      'Solicitud': '#ffc107',
      'TomarCargo': '#90caf9',
      'Preparando': '#ff9800',
      'EnTransito': '#4caf50',
      'En Tránsito': '#4caf50',
      'Recibido': '#28a745',
      'Cancelado': '#dc3545'
    };
    return estadoMap[estado] || '#6c757d';
  };

  const getEstadoTexto = (estado) => {
    const estadoMap = {
      'Solicitud': 'Pendiente',
      'TomarCargo': 'En Proceso',
      'Preparando': 'Preparando',
      'EnTransito': 'En Transito',
      'En Tránsito': 'En Transito',
      'Recibido': 'Completado',
      'Cancelado': 'Cancelado'
    };
    return estadoMap[estado] || estado;
  };

  const puedeConfirmar = (estado) => {
    return estado === 'EnTransito' || estado === 'En Tránsito';
  };

  // Obtener stock actual de un producto en mi inventario
  const getStockActual = (productoId) => {
    const stockItem = miStockLocal.find(s => s.id === productoId);
    return stockItem ? stockItem.cantidad : 0;
  };

  // Filtrar productos que tienen stock en central
  const filteredProductos = catalogoProductos.filter(p =>
    p.stockCentral > 0 &&
    ((p.nombre || '').toLowerCase().includes(productFilter.toLowerCase()) ||
     (p.marca || '').toLowerCase().includes(productFilter.toLowerCase()) ||
     (p.color || '').toLowerCase().includes(productFilter.toLowerCase()))
  );

  const tabs = esCentral ? [
    { id: 'activos', label: 'Pedidos Pendientes', count: pedidos.filter(p => p.estado !== 'Recibido').length },
    { id: 'historial', label: 'Historial Completados', count: historial.length }
  ] : [
    { id: 'activos', label: 'Mis Pedidos', count: pedidos.filter(p => p.estado !== 'Recibido').length },
    { id: 'historial', label: 'Historial', count: historial.length },
    { id: 'solicitar', label: 'Nueva Solicitud', count: solicitudItems.length }
  ];

  return (
    <div className="pedidos-container">
      <div className="pedidos-header">
        <div>
          <h1>{esCentral ? 'Gestion de Encomiendas' : 'Mis Pedidos a Central'}</h1>
          <p>{esCentral ? 'Atienda las solicitudes de las sucursales' : 'Solicite productos a la central cuando su stock sea critico'}</p>
        </div>
        <div className="header-actions">
          <Button variant="secondary" onClick={fetchPedidos} disabled={loading}>
            Actualizar
          </Button>
        </div>
      </div>

      <div className="pedidos-info-box">
        <div className="info-icon">i</div>
        <div className="info-content">
          <strong>Flujo de Encomiendas:</strong>
          <div className="flujo-pasos">
            <span className="flujo-paso">1. Solicitud</span>
            <span className="flujo-flecha">→</span>
            <span className="flujo-paso">2. Tomar Cargo</span>
            <span className="flujo-flecha">→</span>
            <span className="flujo-paso">3. Despachar</span>
            <span className="flujo-flecha">→</span>
            <span className="flujo-paso">4. En Transito</span>
            <span className="flujo-flecha">→</span>
            <span className="flujo-paso">5. Recibir</span>
          </div>
          {!esCentral && (
            <>
              <p className="info-detalle">Cuando su pedido este en estado "En Transito", confirme la recepcion para que el stock se sume a su inventario local.</p>
              <p className="info-detalle">Puede solicitar cualquier producto disponible en la central, incluso si ya tiene stock (para aumentar inventario).</p>
            </>
          )}
          {esCentral && (
            <p className="info-detalle">Tome el cargo de un pedido para evitar duplicidad. Luego asigne las cantidades a enviar y registre la guia de transporte.</p>
          )}
        </div>
      </div>

      {successMsg && <div className="alert-success">{successMsg}</div>}
      {errorMsg && <div className="alert-error">{errorMsg}</div>}

      <div className="pedidos-tabs">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label} {tab.count > 0 && <span className="tab-count">{tab.count}</span>}
          </button>
        ))}
      </div>

      {activeTab === 'activos' && (
        <>
          {loading ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Cargando pedidos...</p>
            </div>
          ) : pedidos.filter(p => p.estado !== 'Recibido').length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon"></div>
              <h3>No hay pedidos activos</h3>
              <p>{esCentral ? 'No hay solicitudes pendientes de las sucursales.' : 'No tiene pedidos activos. Solicite productos desde la pestana "Nueva Solicitud".'}</p>
            </div>
          ) : esCentral ? (
            <Table 
              headers={['Folio', 'Sucursal', 'Fecha Solicitud', 'Estado', 'Productos', 'Encargado', 'Acciones']}
              data={pedidos.filter(p => p.estado !== 'Recibido')}
              keyExtractor={(item) => item.id}
              renderRow={(item, idx) => {
                const estado = item.estado || 'Solicitud';
                const sucursal = item.sucursalDestino || 'Sucursal';
                const fecha = item.fechaSolicitud;
                const productos = item.cantidadProductos || item.detalles?.length || 0;
                const encargado = item.encargadoSuperior || 'Sin asignar';
                
                return (
                  <tr key={item.id}>
                    <td className="folio-cell"><strong>PED-{item.id?.substring(0,8)}</strong></td>
                    <td><strong>{sucursal}</strong></td>
                    <td>{fecha ? new Date(fecha).toLocaleString() : '-'}</td>
                    <td>
                      <span className="estado-badge" style={{backgroundColor: getEstadoColor(estado)}}>
                        {getEstadoTexto(estado)}
                      </span>
                    </td>
                    <td>{productos} productos</td>
                    <td>{encargado}</td>
                    <td>
                      <div className="acciones-group">
                        <Button size="sm" variant="secondary" onClick={() => openDetalle(item)}>Ver</Button>
                      </div>
                    </td>
                  </tr>
                );
              }}
            />
          ) : (
            <Table 
              headers={['Folio', 'Fecha Solicitud', 'Fecha Envio', 'Estado', 'Productos', 'Acciones']}
              data={pedidos.filter(p => p.estado !== 'Recibido')}
              keyExtractor={(item) => item.id}
              renderRow={(item, idx) => {
                const estado = item.estado || 'Solicitud';
                const fechaSolicitud = item.fechaSolicitud;
                const fechaEnvio = item.fechaEnvio;
                const productos = item.cantidadProductos || item.detalles?.length || 0;
                
                return (
                  <tr key={item.id}>
                    <td className="folio-cell"><strong>PED-{item.id?.substring(0,8)}</strong></td>
                    <td>{fechaSolicitud ? new Date(fechaSolicitud).toLocaleString() : '-'}</td>
                    <td>{fechaEnvio ? new Date(fechaEnvio).toLocaleString() : 'No enviado'}</td>
                    <td>
                      <div className="estado-container">
                        <span className="estado-badge" style={{backgroundColor: getEstadoColor(estado)}}>
                          {getEstadoTexto(estado)}
                        </span>
                        {puedeConfirmar(estado) && (
                          <div className="estado-accion">Listo para confirmar</div>
                        )}
                      </div>
                    </td>
                    <td>{productos} productos</td>
                    <td>
                      <div className="acciones-group">
                        <Button size="sm" variant="secondary" onClick={() => openDetalle(item)}>Ver</Button>
                        {puedeConfirmar(estado) && (
                          <Button 
                            size="sm" 
                            variant="success" 
                            onClick={() => handleConfirmarRecepcion(item.id, item.sucursalDestino || 'sucursal')}
                            loading={confirmando}
                          >
                            Confirmar Recepcion
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              }}
            />
          )}
        </>
      )}

      {activeTab === 'historial' && (
        <>
          {esCentral && loadingHistorial ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Cargando historial...</p>
            </div>
          ) : (esCentral ? historial.length === 0 : historial.length === 0) ? (
            <div className="empty-state">
              <div className="empty-icon">📋</div>
              <h3>No hay historial</h3>
              <p>Aun no hay pedidos completados.</p>
            </div>
          ) : esCentral ? (
            <Table 
              headers={['Folio', 'Sucursal', 'Fecha Solicitud', 'Fecha Recepcion', 'Guia', 'Productos', 'Acciones']}
              data={historial}
              keyExtractor={(item) => item.id}
              renderRow={(item, idx) => {
                const sucursal = item.sucursalDestino || 'Sucursal';
                const fechaSolicitud = item.fechaSolicitud;
                const fechaRecepcion = item.fechaRecepcion;
                const productos = item.cantidadProductos || item.detalles?.length || 0;
                
                return (
                  <tr key={item.id}>
                    <td className="folio-cell"><strong>PED-{item.id?.substring(0,8)}</strong></td>
                    <td><strong>{sucursal}</strong></td>
                    <td>{fechaSolicitud ? new Date(fechaSolicitud).toLocaleString() : '-'}</td>
                    <td>{fechaRecepcion ? new Date(fechaRecepcion).toLocaleString() : '-'}</td>
                    <td>{item.guiaTransporte || 'N/A'}</td>
                    <td>{productos} productos</td>
                    <td>
                      <Button size="sm" variant="secondary" onClick={() => openHistorialDetalle(item)}>Ver</Button>
                    </td>
                  </tr>
                );
              }}
            />
          ) : (
            <Table 
              headers={['Folio', 'Fecha Solicitud', 'Fecha Recepcion', 'Guia', 'Productos', 'Acciones']}
              data={historial}
              keyExtractor={(item) => item.id}
              renderRow={(item, idx) => {
                const fechaSolicitud = item.fechaSolicitud;
                const fechaRecepcion = item.fechaRecepcion;
                const productos = item.cantidadProductos || item.detalles?.length || 0;
                
                return (
                  <tr key={item.id}>
                    <td className="folio-cell"><strong>PED-{item.id?.substring(0,8)}</strong></td>
                    <td>{fechaSolicitud ? new Date(fechaSolicitud).toLocaleString() : '-'}</td>
                    <td>{fechaRecepcion ? new Date(fechaRecepcion).toLocaleString() : '-'}</td>
                    <td>{item.guiaTransporte || 'N/A'}</td>
                    <td>{productos} productos</td>
                    <td>
                      <Button size="sm" variant="secondary" onClick={() => openHistorialDetalle(item)}>Ver</Button>
                    </td>
                  </tr>
                );
              }}
            />
          )}
        </>
      )}

      {activeTab === 'solicitar' && !esCentral && (
        <div className="solicitud-container">
          <div className="solicitud-header">
            <h3>Solicitar Productos a la Central</h3>
            <p>Seleccione productos del catalogo general para solicitar a la central. Puede solicitar cualquier producto, incluso si ya tiene stock.</p>
          </div>

          {cargandoCatalogo || cargandoStock ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Cargando catalogo de productos...</p>
            </div>
          ) : catalogoProductos.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon"></div>
              <p>No hay productos disponibles en la central</p>
              <p className="empty-hint">La central no tiene productos registrados o no hay stock disponible.</p>
            </div>
          ) : (
            <>
              <div className="producto-busqueda">
                <input
                  type="text"
                  value={productFilter}
                  onChange={(e) => setProductFilter(e.target.value)}
                  placeholder="Buscar producto por nombre, marca o color..."
                />
                <div className="selector-agregar">
                  <select
                    value={solicitudForm.productoVarianteId}
                    onChange={(e) => setSolicitudForm(prev => ({ ...prev, productoVarianteId: e.target.value }))}
                  >
                    <option value="">Seleccione un producto</option>
                    {filteredProductos.map(p => {
                      const stockActual = getStockActual(p.id);
                      return (
                        <option key={p.id} value={p.id}>
                          {p.nombre} - {p.marca} - {p.talla} - {p.color} | Stock Central: {p.stockCentral} | Mi Stock: {stockActual}
                        </option>
                      );
                    })}
                  </select>
                  <input
                    type="number"
                    min="1"
                    value={solicitudForm.cantidad}
                    onChange={(e) => setSolicitudForm(prev => ({ ...prev, cantidad: Math.max(1, parseInt(e.target.value) || 1) }))}
                    placeholder="Cantidad"
                  />
                  <Button size="sm" variant="secondary" onClick={addSolicitudItem}>Agregar</Button>
                </div>
              </div>

              {filteredProductos.length === 0 && productFilter && (
                <div className="no-results">
                  No se encontraron productos con el criterio de busqueda.
                </div>
              )}

              {solicitudItems.length > 0 && (
                <div className="solicitud-items">
                  <h4>Productos a solicitar ({solicitudItems.length})</h4>
                  <div className="items-lista">
                    {solicitudItems.map(item => {
                      const stockActual = getStockActual(item.id);
                      return (
                        <div key={item.id} className="solicitud-item">
                          <div className="item-info">
                            <strong>{item.productoNombre}</strong>
                            <div className="item-detalles">
                              <span>{item.marca}</span>
                              <span>{item.talla}</span>
                              <span>{item.color}</span>
                              <span className="item-precio">{item.precio} Bs.</span>
                            </div>
                            <div className="item-stock-info">
                              <span className="stock-central-info">Stock Central: {item.stockCentral} uds.</span>
                              <span className={`stock-actual-info ${stockActual === 0 ? 'stock-critico-text' : ''}`}>
                                Mi Stock Actual: {stockActual} uds.
                              </span>
                            </div>
                          </div>
                          <div className="item-cantidad">
                            <span>{item.cantidad} uds.</span>
                            <Button size="sm" variant="danger" onClick={() => removeSolicitudItem(item.id)}>Eliminar</Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="solicitud-actions">
                    <Button variant="primary" onClick={handleSubmitSolicitud} loading={enviandoSolicitud}>
                      Enviar Solicitud a Central
                    </Button>
                  </div>
                </div>
              )}

              {solicitudItems.length === 0 && filteredProductos.length > 0 && (
                <div className="empty-selection">
                  <div className="empty-icon">🛒</div>
                  <p>No hay productos en la solicitud</p>
                  <p className="empty-hint">Seleccione productos del catalogo y agreguelos a su solicitud.</p>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Modal de detalle de pedido */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Detalle del Pedido" size="lg" footer={<Button variant="secondary" onClick={() => setModalOpen(false)}>Cerrar</Button>}>
        {selectedPedido && (
          <div className="detalle-pedido">
            <div className="detalle-info">
              <div className="info-row"><span className="info-label">Folio:</span><span className="info-value">PED-{selectedPedido.id?.substring(0,8)}</span></div>
              {!esCentral && <div className="info-row"><span className="info-label">Sucursal:</span><span className="info-value">{selectedPedido.sucursalDestino || 'N/A'}</span></div>}
              <div className="info-row"><span className="info-label">Fecha Solicitud:</span><span className="info-value">{selectedPedido.fechaSolicitud ? new Date(selectedPedido.fechaSolicitud).toLocaleString() : '-'}</span></div>
              <div className="info-row"><span className="info-label">Fecha Envio:</span><span className="info-value">{selectedPedido.fechaEnvio ? new Date(selectedPedido.fechaEnvio).toLocaleString() : 'No enviado'}</span></div>
              <div className="info-row"><span className="info-label">Guia Transporte:</span><span className="info-value">{selectedPedido.guiaTransporte || 'N/A'}</span></div>
              <div className="info-row"><span className="info-label">Estado:</span><span className="estado-badge" style={{backgroundColor: getEstadoColor(selectedPedido.estado)}}>{getEstadoTexto(selectedPedido.estado)}</span></div>
              {selectedPedido.encargadoSuperior && <div className="info-row"><span className="info-label">Encargado Despacho:</span><span className="info-value">{selectedPedido.encargadoSuperior}</span></div>}
              {selectedPedido.comentario && <div className="info-row"><span className="info-label">Comentario:</span><span className="info-value">{selectedPedido.comentario}</span></div>}
            </div>

            <div className="detalle-productos">
              <h4>Productos del Pedido</h4>
              <div className="productos-lista">
                {(selectedPedido.detalles || []).map((item, index) => (
                  <div key={index} className="producto-item">
                    <div className="producto-info">
                      <strong>{item.productoNombre || 'Producto'}</strong>
                      <div className="producto-detalles">
                        {item.talla && <span>Talla: {item.talla}</span>}
                        {item.color && <span>Color: {item.color}</span>}
                      </div>
                    </div>
                    <div className="producto-cantidades">
                      <div className="solicitado">Solicitado: {item.cantidadSolicitada || 0} uds.</div>
                      {item.cantidadEnviada > 0 && <div className="enviado">Enviado: {item.cantidadEnviada} uds.</div>}
                      {item.cantidadRecibida > 0 && <div className="recibido">Recibido: {item.cantidadRecibida} uds.</div>}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="detalle-nota">
              <strong>Nota:</strong> Al confirmar la recepcion, el stock local se actualizara automaticamente con las cantidades recibidas.
            </div>
          </div>
        )}
      </Modal>

      {/* Modal de detalle de historial */}
      <Modal isOpen={modalHistorialOpen} onClose={() => setModalHistorialOpen(false)} title="Detalle de Pedido Completado" size="lg" footer={<Button variant="secondary" onClick={() => setModalHistorialOpen(false)}>Cerrar</Button>}>
        {selectedPedido && (
          <div className="detalle-pedido">
            <div className="detalle-info">
              <div className="info-row"><span className="info-label">Folio:</span><span className="info-value">PED-{selectedPedido.id?.substring(0,8)}</span></div>
              {!esCentral && <div className="info-row"><span className="info-label">Sucursal:</span><span className="info-value">{selectedPedido.sucursalDestino || 'N/A'}</span></div>}
              <div className="info-row"><span className="info-label">Fecha Solicitud:</span><span className="info-value">{selectedPedido.fechaSolicitud ? new Date(selectedPedido.fechaSolicitud).toLocaleString() : '-'}</span></div>
              <div className="info-row"><span className="info-label">Fecha Envio:</span><span className="info-value">{selectedPedido.fechaEnvio ? new Date(selectedPedido.fechaEnvio).toLocaleString() : '-'}</span></div>
              <div className="info-row"><span className="info-label">Fecha Recepcion:</span><span className="info-value">{selectedPedido.fechaRecepcion ? new Date(selectedPedido.fechaRecepcion).toLocaleString() : '-'}</span></div>
              <div className="info-row"><span className="info-label">Guia Transporte:</span><span className="info-value">{selectedPedido.guiaTransporte || 'N/A'}</span></div>
              {selectedPedido.encargadoSuperior && <div className="info-row"><span className="info-label">Encargado Despacho:</span><span className="info-value">{selectedPedido.encargadoSuperior}</span></div>}
              {selectedPedido.comentario && <div className="info-row"><span className="info-label">Comentario:</span><span className="info-value">{selectedPedido.comentario}</span></div>}
            </div>

            <div className="detalle-productos">
              <h4>Productos Enviados</h4>
              <div className="productos-lista">
                {(selectedPedido.detalles || []).map((item, index) => (
                  <div key={index} className="producto-item">
                    <div className="producto-info">
                      <strong>{item.productoNombre || 'Producto'}</strong>
                      <div className="producto-detalles">
                        {item.talla && <span>Talla: {item.talla}</span>}
                        {item.color && <span>Color: {item.color}</span>}
                      </div>
                    </div>
                    <div className="producto-cantidades">
                      <div className="solicitado">Solicitado: {item.cantidadSolicitada || 0} uds.</div>
                      <div className="enviado">Enviado: {item.cantidadEnviada || 0} uds.</div>
                      <div className="recibido">Recibido: {item.cantidadRecibida || 0} uds.</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Pedidos;