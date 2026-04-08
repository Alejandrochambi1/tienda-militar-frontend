import React, { useState, useEffect, useCallback } from 'react';
import Table from '../../../components/ui/Table/Table';
import Button from '../../../components/ui/Button/Button';
import Modal from '../../../components/ui/Modal/Modal';
import { logisticaApi } from '../../../api/logisticaApi';
import './Despachos.css';

const Despachos = () => {
  const [despachos, setDespachos] = useState([]);
  const [historial, setHistorial] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingHistorial, setLoadingHistorial] = useState(false);
  const [selectedDespacho, setSelectedDespacho] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalHistorialOpen, setModalHistorialOpen] = useState(false);
  const [dispatchModalOpen, setDispatchModalOpen] = useState(false);
  const [dispatchData, setDispatchData] = useState([]);
  const [guiaTransporte, setGuiaTransporte] = useState('');
  const [comentario, setComentario] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [tomandoCargo, setTomandoCargo] = useState(false);
  const [despachando, setDespachando] = useState(false);
  const [activeTab, setActiveTab] = useState('pendientes');

  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  const showError = (msg) => {
    setErrorMsg(msg);
    setTimeout(() => setErrorMsg(''), 4000);
  };

  const fetchDespachos = useCallback(async () => {
    setLoading(true);
    try {
      const data = await logisticaApi.getPendientes();
      setDespachos(data || []);
    } catch (error) {
      console.error('Error cargando despachos:', error);
      showError('Error al cargar los despachos pendientes');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchHistorial = useCallback(async () => {
    setLoadingHistorial(true);
    try {
      const data = await logisticaApi.getHistorialEncomiendas();
      setHistorial(data || []);
    } catch (error) {
      console.error('Error cargando historial:', error);
    } finally {
      setLoadingHistorial(false);
    }
  }, []);

  useEffect(() => {
    fetchDespachos();
    fetchHistorial();
  }, [fetchDespachos, fetchHistorial]);

  const handleTomarCargo = async (id, destino) => {
    if (!window.confirm(`Tomar cargo del pedido para "${destino}"?\n\nEste pedido quedara bloqueado para otros encargados.`)) return;
    
    setTomandoCargo(true);
    try {
      await logisticaApi.tomarCargo(id);
      showSuccess(`Pedido para "${destino}" tomado. Ahora puedes proceder al despacho.`);
      fetchDespachos();
    } catch (error) {
      console.error(error);
      showError(error.response?.data?.message || 'No se pudo tomar el cargo. Es posible que otro encargado ya lo haya tomado.');
    } finally {
      setTomandoCargo(false);
    }
  };

  const openDetails = (item) => {
    setSelectedDespacho(item);
    setModalOpen(true);
  };

  const openHistorialDetails = (item) => {
    setSelectedDespacho(item);
    setModalHistorialOpen(true);
  };

  const openDispatchModal = (item) => {
    const detalles = item.detalles || item.items || [];
    setSelectedDespacho(item);
    setDispatchData(detalles.map(d => ({
      productoVarianteId: d.productoVarianteId || d.id,
      productoNombre: d.productoNombre || d.ProductoNombre || d.producto?.nombre || 'Sin nombre',
      talla: d.talla || d.Talla || '',
      color: d.color || d.Color || '',
      cantidadSolicitada: d.cantidadSolicitada || d.CantidadSolicitada || d.cantidad || 0,
      cantidadAEnviar: d.cantidadSolicitada || d.CantidadSolicitada || d.cantidad || 0
    })));
    setGuiaTransporte('');
    setComentario('');
    setDispatchModalOpen(true);
  };

  const handleUpdateCantidad = (id, value) => {
    const cantidad = Math.max(0, Number(value));
    setDispatchData(prev => prev.map(d => 
      d.productoVarianteId === id ? { ...d, cantidadAEnviar: cantidad } : d
    ));
  };

  const handleSelectAll = () => {
    setDispatchData(prev => prev.map(d => ({
      ...d,
      cantidadAEnviar: d.cantidadSolicitada
    })));
  };

  const handleClearAll = () => {
    setDispatchData(prev => prev.map(d => ({
      ...d,
      cantidadAEnviar: 0
    })));
  };

  const confirmarDespacho = async () => {
    if (!selectedDespacho) return;
    
    const itemsAEnviar = dispatchData.filter(d => d.cantidadAEnviar > 0);
    if (itemsAEnviar.length === 0) {
      showError('Debe enviar al menos 1 unidad de algun producto.');
      return;
    }

    if (!guiaTransporte.trim()) {
      showError('La guia de transporte es obligatoria para el seguimiento del envio.');
      return;
    }

    const destino = selectedDespacho.sucursalDestino || selectedDespacho.SucursalDestino || selectedDespacho.destino;
    const resumenProductos = itemsAEnviar.map(d => `${d.productoNombre}: ${d.cantidadAEnviar} uds.`).join('\n');
    
    if (!window.confirm(`Confirmar despacho de productos hacia "${destino}"?\n\nProductos a enviar:\n${resumenProductos}\n\nGuia de transporte: ${guiaTransporte}\n\nEl stock central disminuira y los productos pasaran a estado "En Transito".`)) return;

    setDespachando(true);
    try {
      const payload = {
        EncomiendaId: selectedDespacho.id || selectedDespacho.Id,
        Detalles: itemsAEnviar.map(d => ({ 
          productoVarianteId: d.productoVarianteId, 
          cantidadAEnviar: Number(d.cantidadAEnviar) 
        })),
        GuiaTransporte: guiaTransporte,
        Comentario: comentario
      };

      await logisticaApi.despachar(payload);
      showSuccess(`Despacho registrado exitosamente.\n\nSe han enviado los productos a "${destino}".\nGuia: ${guiaTransporte}\n\nEl stock central ha sido actualizado.`);
      setDispatchModalOpen(false);
      fetchDespachos();
      fetchHistorial();
    } catch (error) {
      console.error(error);
      showError(error.response?.data?.message || 'Error de despacho. Verifique que haya suficiente stock central.');
    } finally {
      setDespachando(false);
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

  const getEstadoDescripcion = (estado) => {
    const descMap = {
      'Solicitud': 'La sucursal ha solicitado productos. Esperando que un encargado tome el cargo.',
      'TomarCargo': 'Un encargado ha tomado el pedido. Esta preparando el despacho.',
      'EnTransito': 'Los productos han sido despachados y estan en camino a la sucursal.',
      'En Tránsito': 'Los productos han sido despachados y estan en camino a la sucursal.',
      'Recibido': 'La sucursal ha confirmado la recepcion de los productos.'
    };
    return descMap[estado] || 'Estado del pedido';
  };

  const tabs = [
    { id: 'pendientes', label: 'Pedidos Pendientes', count: despachos.length },
    { id: 'historial', label: 'Historial Completados', count: historial.filter(h => h.estado === 'Recibido').length }
  ];

  return (
    <div className="despachos-container">
      <div className="despachos-header">
        <div>
          <h1>Gestion de Despachos y Encomiendas</h1>
          <p>Atiende las solicitudes de envio de las sucursales. Controla el flujo de stock desde el almacen central.</p>
        </div>
        <div className="header-actions">
          <Button variant="secondary" onClick={fetchDespachos} disabled={loading}>
            Actualizar
          </Button>
        </div>
      </div>

      <div className="flujo-info-box">
        <div className="flujo-icon">i</div>
        <div className="flujo-content">
          <strong>Flujo de trabajo para Encomiendas:</strong>
          <div className="flujo-pasos">
            <span className="flujo-paso">1. Solicitud de sucursal</span>
            <span className="flujo-flecha">→</span>
            <span className="flujo-paso">2. Tomar cargo</span>
            <span className="flujo-flecha">→</span>
            <span className="flujo-paso">3. Asignar cantidades</span>
            <span className="flujo-flecha">→</span>
            <span className="flujo-paso">4. Registrar guia</span>
            <span className="flujo-flecha">→</span>
            <span className="flujo-paso">5. Despachar</span>
            <span className="flujo-flecha">→</span>
            <span className="flujo-paso">6. Sucursal recibe</span>
          </div>
          <p className="info-detalle">Al despachar, el stock central disminuye automaticamente. Los productos pasan a estado "En Transito" hasta que la sucursal confirme recepcion.</p>
        </div>
      </div>

      {successMsg && (
        <div className="alert-success">
          <div className="alert-icon">✓</div>
          <div className="alert-message">{successMsg}</div>
        </div>
      )}
      {errorMsg && (
        <div className="alert-error">
          <div className="alert-icon">⚠</div>
          <div className="alert-message">{errorMsg}</div>
        </div>
      )}

      <div className="despachos-tabs">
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

      {activeTab === 'pendientes' && (
        <>
          {loading ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Cargando solicitudes pendientes...</p>
            </div>
          ) : despachos.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon"></div>
              <h3>No hay pedidos pendientes</h3>
              <p>No hay solicitudes de encomienda en este momento. Las sucursales pueden solicitar productos cuando necesiten reabastecimiento.</p>
            </div>
          ) : (
            <Table
              headers={['Folio', 'Sucursal Destino', 'Fecha Solicitud', 'Estado', 'Productos', 'Encargado', 'Acciones']}
              data={despachos}
              keyExtractor={(item) => item.id || item.Id}
              renderRow={(item, idx) => {
                const destino = item.sucursalDestino || item.SucursalDestino || item.destino || 'Desconocido';
                const fecha = item.fechaSolicitud || item.FechaSolicitud || item.fecha;
                const estado = item.estado || item.Estado || 'Solicitud';
                const productos = item.cantidadProductos || item.CantidadProductos || item.detalles?.length || 0;
                const encargado = item.encargadoSuperior || 'Sin asignar';
                
                return (
                  <tr key={item.id || idx}>
                    <td className="folio-cell"><strong>PED-{item.id?.substring(0,8)}</strong></td>
                    <td className="destino-cell">
                      <strong>{destino}</strong>
                    </td>
                    <td className="fecha-cell">{fecha ? new Date(fecha).toLocaleString() : '-'}</td>
                    <td className="estado-cell">
                      <div className="estado-container">
                        <span className="estado-badge" style={{ backgroundColor: getEstadoColor(estado) }}>
                          {getEstadoTexto(estado)}
                        </span>
                        <div className="estado-descripcion">{getEstadoDescripcion(estado)}</div>
                      </div>
                    </td>
                    <td className="productos-cell">{productos} productos</td>
                    <td className="encargado-cell">{encargado}</td>
                    <td className="acciones-cell">
                      <div className="acciones-group">
                        <Button size="sm" variant="secondary" onClick={() => openDetails(item)}>
                          Ver Detalles
                        </Button>
                        {estado === 'Solicitud' && (
                          <Button 
                            size="sm" 
                            variant="primary" 
                            onClick={() => handleTomarCargo(item.id || item.Id, destino)}
                            loading={tomandoCargo}
                            disabled={tomandoCargo}
                          >
                            Tomar Cargo
                          </Button>
                        )}
                        {estado === 'TomarCargo' && (
                          <Button size="sm" variant="success" onClick={() => openDispatchModal(item)}>
                            Despachar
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
          {loadingHistorial ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Cargando historial...</p>
            </div>
          ) : historial.filter(h => h.estado === 'Recibido').length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon"></div>
              <h3>No hay historial</h3>
              <p>Aun no hay encomiendas completadas.</p>
            </div>
          ) : (
            <Table
              headers={['Folio', 'Sucursal Destino', 'Fecha Solicitud', 'Fecha Recepcion', 'Guia', 'Productos', 'Acciones']}
              data={historial.filter(h => h.estado === 'Recibido')}
              keyExtractor={(item) => item.id}
              renderRow={(item, idx) => {
                const destino = item.sucursalDestino || 'Sucursal';
                const fechaSolicitud = item.fechaSolicitud;
                const fechaRecepcion = item.fechaRecepcion;
                const productos = item.cantidadProductos || item.detalles?.length || 0;
                
                return (
                  <tr key={item.id || idx}>
                    <td className="folio-cell"><strong>PED-{item.id?.substring(0,8)}</strong></td>
                    <td><strong>{destino}</strong></td>
                    <td>{fechaSolicitud ? new Date(fechaSolicitud).toLocaleString() : '-'}</td>
                    <td>{fechaRecepcion ? new Date(fechaRecepcion).toLocaleString() : '-'}</td>
                    <td>{item.guiaTransporte || 'N/A'}</td>
                    <td>{productos} productos</td>
                    <td>
                      <Button size="sm" variant="secondary" onClick={() => openHistorialDetails(item)}>
                        Ver Detalle
                      </Button>
                    </td>
                  </tr>
                );
              }}
            />
          )}
        </>
      )}

      {/* Modal de detalles del pedido */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Detalle de la Encomienda"
        size="lg"
        footer={<Button variant="secondary" onClick={() => setModalOpen(false)}>Cerrar</Button>}
      >
        {selectedDespacho && (
          <div className="detalle-modal">
            <div className="detalle-info">
              <div className="info-row"><span className="info-label">Folio:</span><span className="info-value">PED-{selectedDespacho.id?.substring(0,8)}</span></div>
              <div className="info-row"><span className="info-label">Sucursal Destino:</span><span className="info-value">{selectedDespacho.sucursalDestino || selectedDespacho.SucursalDestino || selectedDespacho.destino}</span></div>
              <div className="info-row"><span className="info-label">Fecha Solicitud:</span><span className="info-value">{selectedDespacho.fechaSolicitud ? new Date(selectedDespacho.fechaSolicitud).toLocaleString() : '-'}</span></div>
              <div className="info-row"><span className="info-label">Estado Actual:</span><span className="estado-badge" style={{ backgroundColor: getEstadoColor(selectedDespacho.estado) }}>{getEstadoTexto(selectedDespacho.estado)}</span></div>
              {selectedDespacho.encargadoSuperior && (
                <div className="info-row"><span className="info-label">Encargado del Despacho:</span><span className="info-value">{selectedDespacho.encargadoSuperior}</span></div>
              )}
            </div>
            
            <div className="detalle-productos">
              <h4>Productos Solicitados</h4>
              <div className="productos-lista">
                {(selectedDespacho.detalles || selectedDespacho.items || []).map((item, index) => (
                  <div key={index} className="producto-item">
                    <div className="producto-info">
                      <strong>{item.productoNombre || item.ProductoNombre || item.producto?.nombre || 'Articulo'}</strong>
                      <div className="producto-detalles">
                        {item.talla && <span>Talla: {item.talla}</span>}
                        {item.color && <span>Color: {item.color}</span>}
                      </div>
                    </div>
                    <div className="producto-cantidad">
                      {item.cantidadSolicitada || item.CantidadSolicitada || item.cantidad || 0} unidades solicitadas
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="detalle-nota">
              <strong>Nota:</strong> Una vez despachado, el stock central disminuira automaticamente y la sucursal destino podra confirmar la recepcion.
            </div>
          </div>
        )}
      </Modal>

      {/* Modal de detalle de historial */}
      <Modal
        isOpen={modalHistorialOpen}
        onClose={() => setModalHistorialOpen(false)}
        title="Detalle de Encomienda Completada"
        size="lg"
        footer={<Button variant="secondary" onClick={() => setModalHistorialOpen(false)}>Cerrar</Button>}
      >
        {selectedDespacho && (
          <div className="detalle-modal">
            <div className="detalle-info">
              <div className="info-row"><span className="info-label">Folio:</span><span className="info-value">PED-{selectedDespacho.id?.substring(0,8)}</span></div>
              <div className="info-row"><span className="info-label">Sucursal Destino:</span><span className="info-value">{selectedDespacho.sucursalDestino || 'N/A'}</span></div>
              <div className="info-row"><span className="info-label">Fecha Solicitud:</span><span className="info-value">{selectedDespacho.fechaSolicitud ? new Date(selectedDespacho.fechaSolicitud).toLocaleString() : '-'}</span></div>
              <div className="info-row"><span className="info-label">Fecha Envio:</span><span className="info-value">{selectedDespacho.fechaEnvio ? new Date(selectedDespacho.fechaEnvio).toLocaleString() : '-'}</span></div>
              <div className="info-row"><span className="info-label">Fecha Recepcion:</span><span className="info-value">{selectedDespacho.fechaRecepcion ? new Date(selectedDespacho.fechaRecepcion).toLocaleString() : '-'}</span></div>
              <div className="info-row"><span className="info-label">Guia Transporte:</span><span className="info-value">{selectedDespacho.guiaTransporte || 'N/A'}</span></div>
              <div className="info-row"><span className="info-label">Encargado Despacho:</span><span className="info-value">{selectedDespacho.encargadoSuperior || 'N/A'}</span></div>
              {selectedDespacho.comentario && <div className="info-row"><span className="info-label">Comentario:</span><span className="info-value">{selectedDespacho.comentario}</span></div>}
            </div>

            <div className="detalle-productos">
              <h4>Productos Enviados</h4>
              <div className="productos-lista">
                {(selectedDespacho.detalles || []).map((item, index) => (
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

      {/* Modal de despacho */}
      <Modal
        isOpen={dispatchModalOpen}
        onClose={() => setDispatchModalOpen(false)}
        title="Despachar Encomienda - Asignar Cantidades"
        size="lg"
        footer={
          <div className="modal-buttons">
            <Button variant="secondary" onClick={() => setDispatchModalOpen(false)}>Cancelar</Button>
            <Button variant="primary" onClick={confirmarDespacho} loading={despachando} disabled={despachando}>
              Confirmar Despacho
            </Button>
          </div>
        }
      >
        <div className="despacho-modal">
          <div className="despacho-info-box">
            <p><strong>Sucursal destino:</strong> {selectedDespacho?.sucursalDestino || selectedDespacho?.destino}</p>
            <p><strong>Fecha solicitud:</strong> {selectedDespacho?.fechaSolicitud ? new Date(selectedDespacho.fechaSolicitud).toLocaleString() : '-'}</p>
          </div>

          <div className="despacho-actions">
            <Button size="sm" variant="secondary" onClick={handleSelectAll}>Seleccionar Todos</Button>
            <Button size="sm" variant="secondary" onClick={handleClearAll}>Limpiar Todo</Button>
          </div>
          
          <div className="productos-despacho">
            <h4>Productos a enviar (ajuste las cantidades)</h4>
            <p className="despacho-hint">Puede enviar menos unidades de las solicitadas si no hay stock suficiente en central.</p>
            {dispatchData.map((d, i) => (
              <div key={i} className="producto-despacho-item">
                <div className="producto-info">
                  <strong>{d.productoNombre}</strong>
                  <div className="producto-detalles">
                    {d.talla && <span>Talla: {d.talla}</span>}
                    {d.color && <span>Color: {d.color}</span>}
                  </div>
                  <div className="producto-solicitado">Solicitado: {d.cantidadSolicitada} unidades</div>
                </div>
                <div className="producto-cantidad-input">
                  <label>Enviar:</label>
                  <input
                    type="number"
                    min="0"
                    max={d.cantidadSolicitada}
                    value={d.cantidadAEnviar}
                    onChange={(e) => handleUpdateCantidad(d.productoVarianteId, e.target.value)}
                  />
                  <span className="max-hint">max: {d.cantidadSolicitada}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="despacho-datos">
            <div className="form-field">
              <label>Guia de Transporte *</label>
              <input
                type="text"
                value={guiaTransporte}
                onChange={(e) => setGuiaTransporte(e.target.value)}
                placeholder="Ej: FLOTA-2024-001234"
              />
              <small>Numero de guia o referencia del envio para seguimiento</small>
            </div>
            <div className="form-field">
              <label>Comentario (opcional)</label>
              <textarea
                value={comentario}
                onChange={(e) => setComentario(e.target.value)}
                placeholder="Notas adicionales para la sucursal destino..."
                rows="3"
              />
            </div>
          </div>

          <div className="despacho-nota">
            <strong>Nota sobre el stock:</strong> Al confirmar el despacho, el stock central disminuira en las cantidades indicadas. Los productos pasaran a estado "En Transito" hasta que la sucursal destino confirme la recepcion.
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Despachos;