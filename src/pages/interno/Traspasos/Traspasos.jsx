import React, { useState, useEffect, useCallback } from 'react';
import Table from '../../../components/ui/Table/Table';
import Button from '../../../components/ui/Button/Button';
import Modal from '../../../components/ui/Modal/Modal';
import { logisticaApi } from '../../../api/logisticaApi';
import { sucursalApi } from '../../../api/sucursalApi';
import { useAuth } from '../../../context/AuthContext';
import './Traspasos.css';

const Traspasos = () => {
  const { user, isAdmin, isSuperior } = useAuth();
  
  const [miDepartamento, setMiDepartamento] = useState(null);
  const [miSucursalId, setMiSucursalId] = useState(null);
  const [miStock, setMiStock] = useState([]);
  const [miSucursalNombre, setMiSucursalNombre] = useState('');
  const [esCentral, setEsCentral] = useState(false);
  
  const [traspasosPendientes, setTraspasosPendientes] = useState([]);
  const [traspasosEnviados, setTraspasosEnviados] = useState([]);
  const [traspasosRecibidos, setTraspasosRecibidos] = useState([]);
  const [sucursalesMismaZona, setSucursalesMismaZona] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pendientes');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [despachoModalOpen, setDespachoModalOpen] = useState(false);
  const [detalleModalOpen, setDetalleModalOpen] = useState(false);
  const [selectedTraspaso, setSelectedTraspaso] = useState(null);
  const [despachoData, setDespachoData] = useState([]);
  const [selectedDetalles, setSelectedDetalles] = useState([]);
  const [selectedTitulo, setSelectedTitulo] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [despachando, setDespachando] = useState(false);
  const [enviandoSolicitud, setEnviandoSolicitud] = useState(false);
  const [confirmandoRecepcion, setConfirmandoRecepcion] = useState(false);
  
  const [requestForm, setRequestForm] = useState({
    sucursalDestinoId: '',
    motivo: '',
    productoVarianteId: '',
    cantidad: 1
  });
  const [requestItems, setRequestItems] = useState([]);
  const [productFilter, setProductFilter] = useState('');
  const [cargandoProductos, setCargandoProductos] = useState(false);

  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const showError = (msg) => {
    setErrorMsg(msg);
    setTimeout(() => setErrorMsg(''), 3000);
  };

  const obtenerMiDepartamento = useCallback(async () => {
    try {
      const sucursales = await sucursalApi.getTodas();
      const miSucursal = sucursales.find(s => s.id === user?.sucursalId);
      if (miSucursal) {
        setMiDepartamento(miSucursal.departamentoNum || miSucursal.departamento);
        setMiSucursalId(miSucursal.id);
        setMiSucursalNombre(miSucursal.nombre);
        setEsCentral(miSucursal.esCentral === true);
      }
    } catch (error) {
      console.error('Error obteniendo departamento:', error);
      showError('Error al obtener informacion de la sucursal');
    }
  }, [user?.sucursalId]);

  const fetchMiStock = useCallback(async () => {
    setCargandoProductos(true);
    try {
      const data = await logisticaApi.getMiStock();
      setMiStock(data || []);
    } catch (error) {
      console.error('Error cargando mi stock:', error);
      showError('Error al cargar su inventario');
    } finally {
      setCargandoProductos(false);
    }
  }, []);

  const fetchTraspasos = useCallback(async () => {
    setLoading(true);
    try {
      console.log('Cargando traspasos...');
      
        const pendientes = await logisticaApi.getTraspasosZona();
        console.log('Pendientes (solicitudes que me llegaron):', pendientes?.length || 0);
        setTraspasosPendientes(pendientes || []);
        
        const enviados = await logisticaApi.getTraspasosEnviados();
        console.log('Enviados (traspasos que envie como respuesta):', enviados?.length || 0);
        setTraspasosEnviados(enviados || []);
        
        const recibidos = await logisticaApi.getTraspasosRecibidos();
        console.log('Recibidos (traspasos que solicite y me llegaron):', recibidos?.length || 0);
        setTraspasosRecibidos(recibidos || []);
      
      const todasSucursales = await sucursalApi.getTodas();
      
      let sucursalesFiltradas = [];
      
      if (esCentral) {
        sucursalesFiltradas = todasSucursales.filter(s => {
          return s.id !== miSucursalId && s.estado === 'Activo';
        });
      } else {
        sucursalesFiltradas = todasSucursales.filter(s => {
          const deptoNum = s.departamentoNum || s.departamento;
          return deptoNum === miDepartamento && s.id !== miSucursalId && s.estado === 'Activo';
        });
      }
      
      setSucursalesMismaZona(sucursalesFiltradas);

      if (sucursalesFiltradas.length > 0 && !requestForm.sucursalDestinoId) {
        setRequestForm(prev => ({ ...prev, sucursalDestinoId: sucursalesFiltradas[0].id }));
      }
    } catch (error) {
      console.error('Error cargando traspasos:', error);
      showError('Error al cargar los datos de traspasos');
    } finally {
      setLoading(false);
    }
  }, [miDepartamento, miSucursalId, esCentral]);

  useEffect(() => {
    const init = async () => {
      await obtenerMiDepartamento();
    };
    init();
  }, [obtenerMiDepartamento]);

  useEffect(() => {
    if (miDepartamento && miSucursalId) {
      fetchTraspasos();
      fetchMiStock();
    }
  }, [miDepartamento, miSucursalId, fetchTraspasos, fetchMiStock]);

  const normalizeItems = (traspaso) => {
    const detalles = traspaso.items || traspaso.detalles || [];
    return detalles.map(i => ({
      productoVarianteId: i.productoVarianteId || i.id,
      productoNombre: i.productoNombre || i.producto?.nombre || i.nombre || 'Sin nombre',
      talla: i.talla || '',
      color: i.color || '',
      cantidadSolicitada: i.cantidadSolicitada || i.cantidad || 0
    }));
  };

  const openDespachoModal = (traspaso) => {
    const items = normalizeItems(traspaso);
    const itemsConStock = items.map(i => {
      const miStockItem = miStock.find(s => s.id === i.productoVarianteId);
      const stockDisponible = miStockItem?.cantidad || 0;
      return {
        ...i,
        cantidadAEnviar: 0,
        stockDisponible: stockDisponible,
        puedeEnviar: stockDisponible > 0
      };
    });
    setSelectedTraspaso(traspaso);
    setDespachoData(itemsConStock);
    setDespachoModalOpen(true);
  };

  const handleUpdateCantidad = (id, value) => {
    const cantidad = Math.max(0, Number(value));
    setDespachoData(prev => prev.map(d => 
      d.productoVarianteId === id 
        ? { ...d, cantidadAEnviar: Math.min(cantidad, d.stockDisponible) } 
        : d
    ));
  };

  const handleSelectAll = () => {
    setDespachoData(prev => prev.map(d => ({
      ...d,
      cantidadAEnviar: d.stockDisponible > 0 ? Math.min(d.cantidadSolicitada, d.stockDisponible) : 0
    })));
  };

  const handleClearAll = () => {
    setDespachoData(prev => prev.map(d => ({
      ...d,
      cantidadAEnviar: 0
    })));
  };

  const confirmarDespacho = async () => {
    if (!selectedTraspaso) return;
    
    const itemsAEnviar = despachoData.filter(d => d.cantidadAEnviar > 0);
    if (itemsAEnviar.length === 0) {
      showError('No tiene suficiente stock para enviar ningun producto');
      return;
    }

    const tiendaDestino = selectedTraspaso.tiendaSolicitante || selectedTraspaso.sucursalOrigen?.nombre;
    if (!window.confirm(`Confirmar despacho de ${itemsAEnviar.length} productos hacia ${tiendaDestino}? Su stock local disminuira en las cantidades enviadas.`)) return;

    setDespachando(true);
    try {
      const payload = despachoData
        .filter(d => d.cantidadAEnviar > 0)
        .map(d => ({ 
          productoVarianteId: d.productoVarianteId, 
          cantidadAEnviar: Number(d.cantidadAEnviar) 
        }));

      await logisticaApi.despacharTraspaso(selectedTraspaso.id || selectedTraspaso.Id, payload);
      showSuccess(`Despacho registrado. Se han enviado los productos a ${tiendaDestino}.`);
      setDespachoModalOpen(false);
      await fetchTraspasos();
      await fetchMiStock();
    } catch (error) {
      console.error('Error en despacho:', error);
      showError(error.response?.data?.message || 'Error de despacho. Verifique su stock local.');
    } finally {
      setDespachando(false);
    }
  };

  const confirmarRecepcion = async (traspasoId, sucursalNombre) => {
    if (!window.confirm(`Confirmar recepcion de productos de ${sucursalNombre}? Al confirmar, el stock se sumara a su inventario local y el traspaso se marcara como completado.`)) return;

    setConfirmandoRecepcion(true);
    try {
      console.log('Confirmando recepcion del traspaso:', traspasoId);
      const response = await logisticaApi.confirmarTraspaso(traspasoId);
      console.log('Respuesta confirmacion:', response);
      
      showSuccess(`Recepcion confirmada. Los productos han sido agregados a su inventario local.`);
      
      // Recargar todos los datos para actualizar ambas pestañas
      await fetchTraspasos();
      await fetchMiStock();
      
      // Cambiar automaticamente a la pestaña de recibidos para mostrar el resultado
      setActiveTab('recibidos');
      
    } catch (error) {
      console.error('Error confirmando recepcion:', error);
      showError(error.response?.data?.message || 'Error al confirmar la recepcion');
    } finally {
      setConfirmandoRecepcion(false);
    }
  };

  const verDetalles = (detalles, titulo) => {
    setSelectedDetalles(detalles);
    setSelectedTitulo(titulo);
    setDetalleModalOpen(true);
  };

  const handleRequestChange = (e) => {
    const { name, value } = e.target;
    setRequestForm(prev => ({ ...prev, [name]: name === 'cantidad' ? Number(value) : value }));
  };

  const addRequestItem = () => {
    if (!requestForm.productoVarianteId) {
      showError('Seleccione un producto para solicitar');
      return;
    }

    const product = miStock.find(p => p.id === requestForm.productoVarianteId);
    if (!product) {
      showError('Producto no encontrado en su inventario');
      return;
    }

    const cantidad = requestForm.cantidad;
    if (cantidad <= 0) {
      showError('La cantidad debe ser mayor a 0');
      return;
    }

    setRequestItems(prev => {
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
        productoNombre: product.productoNombre,
        marca: product.marca,
        talla: product.talla,
        color: product.color,
        precio: product.precioNormal,
        cantidad 
      }];
    });

    setRequestForm(prev => ({ ...prev, productoVarianteId: '', cantidad: 1 }));
    showSuccess('Producto agregado a la solicitud');
  };

  const removeRequestItem = (id) => {
    setRequestItems(prev => prev.filter(item => item.id !== id));
  };

  const handleSubmitSolicitud = async () => {
    if (!requestForm.sucursalDestinoId) {
      showError('Seleccione una sucursal destino');
      return;
    }
    if (requestItems.length === 0) {
      showError('Agregue al menos un producto a la solicitud');
      return;
    }

    const sucursalDestino = sucursalesMismaZona.find(s => s.id === requestForm.sucursalDestinoId);
    if (!window.confirm(`Enviar solicitud de traspaso a ${sucursalDestino?.nombre} con ${requestItems.length} productos?`)) return;

    setEnviandoSolicitud(true);
    try {
      const payload = {
        sucursalDestinoId: requestForm.sucursalDestinoId,
        motivo: requestForm.motivo || 'Solicitud de abastecimiento entre tiendas',
        detalles: requestItems.map(item => ({
          productoVarianteId: item.id,
          cantidad: item.cantidad
        }))
      };
      await logisticaApi.solicitarTraspaso(payload);
      showSuccess(`Solicitud enviada a ${sucursalDestino?.nombre}. Espere la confirmacion.`);
      setIsModalOpen(false);
      setRequestItems([]);
      setRequestForm({ 
        sucursalDestinoId: sucursalesMismaZona[0]?.id || '', 
        motivo: '', 
        productoVarianteId: '', 
        cantidad: 1 
      });
      setProductFilter('');
      await fetchTraspasos();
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
      'EnTransito': 'En Transito',
      'En Tránsito': 'En Transito',
      'Recibido': 'Completado',
      'Cancelado': 'Cancelado'
    };
    return estadoMap[estado] || estado;
  };

  const filteredProducts = miStock.filter(p =>
    (p.productoNombre || '').toLowerCase().includes(productFilter.toLowerCase()) ||
    (p.marca || '').toLowerCase().includes(productFilter.toLowerCase()) ||
    (p.color || '').toLowerCase().includes(productFilter.toLowerCase())
  );

  const tabs = [
    { id: 'pendientes', label: 'Solicitudes Recibidas', count: traspasosPendientes.length },
    { id: 'enviados', label: 'Traspasos Enviados', count: traspasosEnviados.length },
    { id: 'recibidos', label: 'Traspasos Recibidos', count: traspasosRecibidos.length }
  ];

  return (
    <div className="traspasos-container">
      <div className="traspasos-header">
        <div>
          <h1>Gestion de Traspasos entre Tiendas</h1>
          <p>Solicite o envie productos a otras tiendas</p>
          {miDepartamento && (
            <div className="zona-info">
              Mi tienda: {miSucursalNombre}
              {esCentral ? ' (Central - Puede enviar a cualquier tienda)' : ` | Zona: ${miDepartamento === 1 ? 'Cochabamba' : miDepartamento === 2 ? 'Santa Cruz' : miDepartamento === 3 ? 'Tarija' : 'Otra zona'}`}
            </div>
          )}
        </div>
        {sucursalesMismaZona.length > 0 && miStock.length > 0 && (
          <Button variant="primary" onClick={() => setIsModalOpen(true)}>
            Nueva Solicitud
          </Button>
        )}
      </div>

      <div className="traspasos-info-box">
        <div className="info-icon">i</div>
        <div className="info-content">
          <strong>Flujo de Traspasos entre Tiendas:</strong>
          <div className="flujo-pasos">
            <span className="flujo-paso">1. Solicitar a otra tienda</span>
            <span className="flujo-flecha">→</span>
            <span className="flujo-paso">2. Tienda recibe solicitud</span>
            <span className="flujo-flecha">→</span>
            <span className="flujo-paso">3. Despacha productos</span>
            <span className="flujo-flecha">→</span>
            <span className="flujo-paso">4. Recibe y confirma</span>
          </div>
          <p className="info-detalle">El stock de la tienda que envia DISMINUYE</p>
          <p className="info-detalle">El stock de la tienda que recibe AUMENTA</p>
          {esCentral ? (
            <p className="info-detalle">La Central puede enviar productos a CUALQUIER tienda del pais</p>
          ) : (
            <p className="info-detalle">Solo se permiten traspasos entre tiendas del MISMO DEPARTAMENTO</p>
          )}
        </div>
      </div>

      {successMsg && <div className="alert-success">{successMsg}</div>}
      {errorMsg && <div className="alert-error">{errorMsg}</div>}

      <div className="traspasos-tabs">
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

      {loading ? (
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Cargando traspasos...</p>
        </div>
      ) : activeTab === 'pendientes' && traspasosPendientes.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <h3>No hay solicitudes pendientes</h3>
          <p>No hay traspasos solicitados a su tienda.</p>
        </div>
      ) : activeTab === 'pendientes' && (
        <Table
          headers={['Tienda Solicitante', 'Motivo', 'Fecha', 'Productos', 'Accion']}
          data={traspasosPendientes}
          keyExtractor={(item) => item.id || item.Id}
          renderRow={(item, idx) => {
            const tiendaSolicitante = item.tiendaSolicitante || item.TiendaSolicitante || item.sucursalOrigen?.nombre || 'Desconocida';
            const motivo = item.motivo || item.Motivo || 'Sin motivo';
            const fecha = item.fechaSolicitud || item.FechaSolicitud;
            const items = item.items || item.detalles || [];
            return (
              <tr key={item.id || idx}>
                <td className="solicitante-cell"><strong>{tiendaSolicitante}</strong></td>
                <td className="motivo-cell">{motivo}</td>
                <td className="fecha-cell">{fecha ? new Date(fecha).toLocaleString() : '-'}</td>
                <td className="productos-cell">
                  <Button size="sm" variant="secondary" onClick={() => verDetalles(items, `Productos solicitados por ${tiendaSolicitante}`)}>
                    Ver ({items.length})
                  </Button>
                </td>
                <td className="accion-cell">
                  <Button size="sm" variant="primary" onClick={() => openDespachoModal(item)}>
                    Despachar
                  </Button>
                </td>
              </tr>
            );
          }}
        />
      )}

      {activeTab === 'enviados' && (
        <Table
          headers={['Tienda Destino', 'Motivo', 'Fecha Envio', 'Estado', 'Productos', 'Accion']}
          data={traspasosEnviados}
          keyExtractor={(item) => item.id}
          renderRow={(item, idx) => {
            const destino = item.sucursalDestino || 'No disponible';
            const estado = item.estado || 'Solicitud';
            const fecha = item.fechaEnvio || item.fechaSolicitud;
            const detalles = item.detalles || [];
            const puedeConfirmar = estado === 'EnTransito' || estado === 'En Tránsito';
            const estaCompletado = estado === 'Recibido';
            
            return (
              <tr key={item.id || idx}>
                <td><strong>{destino}</strong>{destino === 'No disponible' && ' (Error)'}</td>
                <td>{item.motivo || 'Sin motivo'}</td>
                <td>{fecha ? new Date(fecha).toLocaleString() : '-'}</td>
                <td>
                  <span className="estado-badge" style={{ backgroundColor: getEstadoColor(estado) }}>
                    {getEstadoTexto(estado)}
                  </span>
                </td>
                <td>
                  <Button size="sm" variant="secondary" onClick={() => verDetalles(detalles, `Productos enviados a ${destino}`)}>
                    Ver ({detalles.length})
                  </Button>
                </td>
                <td>
                  {puedeConfirmar && (
                    <Button 
                      size="sm" 
                      variant="success" 
                      onClick={() => confirmarRecepcion(item.id, destino)}
                      loading={confirmandoRecepcion}
                    >
                      Confirmar Recepcion
                    </Button>
                  )}
                  {estaCompletado && (
                    <span className="completado-badge">Completado</span>
                  )}
                  {!puedeConfirmar && !estaCompletado && estado === 'Solicitud' && (
                    <span className="pendiente-badge">Pendiente</span>
                  )}
                </td>
              </tr>
            );
          }}
        />
      )}

      {activeTab === 'recibidos' && (
        <Table
          headers={['Tienda Origen', 'Motivo', 'Fecha Recepcion', 'Estado', 'Productos']}
          data={traspasosRecibidos}
          keyExtractor={(item) => item.id}
          renderRow={(item, idx) => {
            const origen = item.sucursalOrigen || 'No disponible';
            const estado = item.estado || 'Solicitud';
            const fecha = item.fechaRecepcion || item.fechaEnvio;
            const detalles = item.detalles || [];
            
            return (
              <tr key={item.id || idx}>
                <td><strong>{origen}</strong>{origen === 'No disponible' && ' (Error)'}</td>
                <td>{item.motivo || 'Sin motivo'}</td>
                <td>{fecha ? new Date(fecha).toLocaleString() : '-'}</td>
                <td>
                  <span className="estado-badge" style={{ backgroundColor: getEstadoColor(estado) }}>
                    {getEstadoTexto(estado)}
                  </span>
                </td>
                <td>
                  <Button size="sm" variant="secondary" onClick={() => verDetalles(detalles, `Productos recibidos de ${origen}`)}>
                    Ver ({detalles.length})
                  </Button>
                </td>
              </tr>
            );
          }}
        />
      )}

      {/* Modal para ver detalles de productos */}
      <Modal
        isOpen={detalleModalOpen}
        onClose={() => setDetalleModalOpen(false)}
        title={selectedTitulo}
        size="md"
        footer={
          <div className="modal-buttons">
            <Button variant="secondary" onClick={() => setDetalleModalOpen(false)}>Cerrar</Button>
          </div>
        }
      >
        <div className="detalle-productos">
          {selectedDetalles.length === 0 ? (
            <p>No hay productos registrados</p>
          ) : (
            <table className="detalle-tabla">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Talla</th>
                  <th>Color</th>
                  <th>Solicitado</th>
                  <th>Enviado</th>
                  <th>Recibido</th>
                </tr>
              </thead>
              <tbody>
                {selectedDetalles.map((d, idx) => (
                  <tr key={idx}>
                    <td>{d.productoNombre || d.ProductoNombre || 'N/A'}</td>
                    <td>{d.talla || d.Talla || 'ST'}</td>
                    <td>{d.color || d.Color || 'N/A'}</td>
                    <td>{d.cantidadSolicitada || d.CantidadSolicitada || 0}</td>
                    <td>{d.cantidadEnviada || d.CantidadEnviada || 0}</td>
                    <td>{d.cantidadRecibida || d.CantidadRecibida || 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Modal>

      {/* Modal para despachar traspaso */}
      <Modal
        isOpen={despachoModalOpen}
        onClose={() => setDespachoModalOpen(false)}
        title="Despachar Traspaso"
        size="lg"
        footer={
          <div className="modal-buttons">
            <Button variant="secondary" onClick={() => setDespachoModalOpen(false)}>Cancelar</Button>
            <Button 
              variant="primary" 
              onClick={confirmarDespacho} 
              loading={despachando} 
              disabled={despachando || despachoData.every(d => d.cantidadAEnviar === 0)}
            >
              Confirmar Despacho
            </Button>
          </div>
        }
      >
        <div className="despacho-modal-content">
          <div className="despacho-info">
            <p><strong>Tienda solicitante:</strong> {selectedTraspaso?.tiendaSolicitante || selectedTraspaso?.sucursalOrigen?.nombre}</p>
            <p><strong>Motivo:</strong> {selectedTraspaso?.motivo || 'Sin motivo'}</p>
          </div>

          <div className="despacho-actions">
            <Button size="sm" variant="secondary" onClick={handleSelectAll}>Seleccionar Todo</Button>
            <Button size="sm" variant="secondary" onClick={handleClearAll}>Limpiar Todo</Button>
          </div>

          <div className="productos-despacho">
            <h4>Productos solicitados</h4>
            <p className="despacho-hint">Solo puede enviar productos que tenga en stock.</p>
            {despachoData.map((d, i) => (
              <div key={i} className={`producto-despacho-item ${d.stockDisponible === 0 ? 'sin-stock' : ''}`}>
                <div className="producto-info">
                  <strong>{d.productoNombre}</strong>
                  <div className="producto-detalles">
                    {d.talla && <span>Talla: {d.talla}</span>}
                    {d.color && <span>Color: {d.color}</span>}
                  </div>
                  <div className="producto-solicitado">Solicitado: {d.cantidadSolicitada} uds.</div>
                  <div className={`producto-stock-disponible ${d.stockDisponible === 0 ? 'sin-stock-text' : d.stockDisponible <= 5 ? 'stock-critico-text' : ''}`}>
                    Mi stock: {d.stockDisponible} uds.
                    {d.stockDisponible === 0 && <span className="stock-advertencia"> - Sin stock para enviar</span>}
                    {d.stockDisponible > 0 && d.stockDisponible <= 5 && <span className="stock-advertencia"> - Stock critico</span>}
                  </div>
                </div>
                <div className="producto-cantidad-input">
                  <label>Enviar:</label>
                  <input
                    type="number"
                    min="0"
                    max={Math.min(d.cantidadSolicitada, d.stockDisponible)}
                    value={d.cantidadAEnviar}
                    onChange={(e) => handleUpdateCantidad(d.productoVarianteId, e.target.value)}
                    disabled={d.stockDisponible === 0}
                  />
                  <span className="max-hint">max: {Math.min(d.cantidadSolicitada, d.stockDisponible)}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="despacho-nota">
            <strong>Nota:</strong> Al confirmar el despacho, su stock local disminuira y los productos quedaran en transito.
          </div>
        </div>
      </Modal>

      {/* Modal para crear solicitud */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setRequestItems([]);
          setProductFilter('');
        }}
        title="Nueva Solicitud de Traspaso"
        size="lg"
        footer={
          <div className="modal-buttons">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>Cancelar</Button>
            <Button variant="primary" onClick={handleSubmitSolicitud} loading={enviandoSolicitud} disabled={enviandoSolicitud}>
              Enviar Solicitud
            </Button>
          </div>
        }
      >
        <div className="solicitud-modal-content">
          <div className="form-field">
            <label>Sucursal destino</label>
            {sucursalesMismaZona.length === 0 ? (
              <div className="no-sucursales-warning">
                No hay otras tiendas disponibles para solicitar traspasos.
              </div>
            ) : (
              <select name="sucursalDestinoId" value={requestForm.sucursalDestinoId} onChange={handleRequestChange}>
                <option value="">Seleccione una tienda</option>
                {sucursalesMismaZona.map(s => (
                  <option key={s.id} value={s.id}>{s.nombre}</option>
                ))}
              </select>
            )}
          </div>

          <div className="form-field">
            <label>Motivo (opcional)</label>
            <input
              type="text"
              name="motivo"
              value={requestForm.motivo}
              onChange={handleRequestChange}
              placeholder="Ej. Reposicion urgente para cliente"
            />
          </div>

          <div className="productos-section">
            <h4>Productos a solicitar</h4>
            <p className="productos-hint">Seleccione productos de su inventario actual para solicitarlos a otra tienda</p>
            
            {cargandoProductos ? (
              <div className="loading-small">Cargando inventario...</div>
            ) : miStock.length === 0 ? (
              <div className="no-stock-warning">
                No hay productos en su inventario. Solicite productos a la Central primero.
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
                  <select
                    name="productoVarianteId"
                    value={requestForm.productoVarianteId}
                    onChange={handleRequestChange}
                  >
                    <option value="">Seleccione un producto</option>
                    {filteredProducts.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.productoNombre} - {p.marca} - {p.talla} - {p.color} (Stock: {p.cantidad} uds.)
                      </option>
                    ))}
                  </select>
                  <div className="cantidad-agregar">
                    <input
                      type="number"
                      name="cantidad"
                      min="1"
                      value={requestForm.cantidad}
                      onChange={handleRequestChange}
                      placeholder="Cantidad"
                    />
                    <Button size="sm" variant="secondary" onClick={addRequestItem}>
                      Agregar
                    </Button>
                  </div>
                </div>

                {requestItems.length > 0 && (
                  <div className="solicitud-items">
                    <h5>Productos a solicitar ({requestItems.length})</h5>
                    <div className="items-lista">
                      {requestItems.map(item => (
                        <div key={item.id} className="solicitud-item">
                          <div className="item-info">
                            <strong>{item.productoNombre}</strong>
                            <div className="item-detalles">
                              <span>{item.marca}</span>
                              <span>{item.talla}</span>
                              <span>{item.color}</span>
                              <span className="item-precio">{item.precio} Bs.</span>
                            </div>
                          </div>
                          <div className="item-cantidad">
                            <span>{item.cantidad} uds.</span>
                            <Button size="sm" variant="danger" onClick={() => removeRequestItem(item.id)}>
                              Eliminar
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="solicitud-nota">
            <strong>Nota:</strong> La solicitud se enviara a la tienda seleccionada. Ellos decidiran que cantidad pueden enviarle segun su stock disponible.
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Traspasos;