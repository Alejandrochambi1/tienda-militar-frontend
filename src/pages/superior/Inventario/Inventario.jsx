import React, { useState, useEffect, useCallback } from 'react';
import Table from '../../../components/ui/Table/Table';
import Button from '../../../components/ui/Button/Button';
import Modal from '../../../components/ui/Modal/Modal';
import TinyMCEEditor from '../../../components/ui/TinyMCEEditor/TinyMCEEditor';
import { productoApi } from '../../../api/productoApi';
import { atributosApi } from '../../../api/atributosApi';
import './Inventario.css';

const Inventario = () => {
  const [inventario, setInventario] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [colores, setColores] = useState([]);
  const [marcas, setMarcas] = useState([]);
  const [tallas, setTallas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentProductId, setCurrentProductId] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [selectedProducto, setSelectedProducto] = useState(null);
  const [variantesModalOpen, setVariantesModalOpen] = useState(false);
  const [preciosModalOpen, setPreciosModalOpen] = useState(false);
  const [preciosEditando, setPreciosEditando] = useState([]);
  const [stockModalOpen, setStockModalOpen] = useState(false);
  const [stockEditando, setStockEditando] = useState({ varianteId: '', stockActual: 0, nuevoStock: 0, productoNombre: '', varianteDesc: '' });
  
  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    imagenUrl: '',
    categoriaId: '',
    proveedorId: '',
    mostrarEnWeb: true,
    variantes: []
  });

  const [nuevaVariante, setNuevaVariante] = useState({
    colorId: '',
    marcaId: '',
    tallaId: '',
    precioNormal: '',
    precioMayorista: '',
    cantidadMinimaMayorista: '',
    cantidad: ''
  });

  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const showError = (msg) => {
    setErrorMsg(msg);
    setTimeout(() => setErrorMsg(''), 3000);
  };

  const fetchInventario = useCallback(async () => {
    setLoading(true);
    try {
      const [data, cats, cols] = await Promise.all([
        productoApi.getAdminListado(),
        atributosApi.getCategorias(),
        atributosApi.getColores()
      ]);
      setInventario(data || []);
      setCategorias(cats || []);
      setColores(cols || []);
    } catch (error) {
      console.error('Error fetching inventario:', error);
      showError('Error al cargar el inventario');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchMarcasYTallas = useCallback(async (categoriaId) => {
    if (!categoriaId) return;
    try {
      const [marcasData, tallasData] = await Promise.all([
        atributosApi.getMarcasPorCategoria(categoriaId),
        atributosApi.getTallasPorCategoria(categoriaId)
      ]);
      setMarcas(marcasData || []);
      setTallas(tallasData || []);
    } catch (error) {
      console.error('Error fetching marcas/tallas:', error);
    }
  }, []);

  useEffect(() => {
    fetchInventario();
  }, [fetchInventario]);

  const handleOpenCreateModal = () => {
    setIsEditing(false);
    setCurrentProductId(null);
    setFormData({
      nombre: '',
      descripcion: '',
      imagenUrl: '',
      categoriaId: categorias[0]?.id || '',
      proveedorId: '',
      mostrarEnWeb: true,
      variantes: []
    });
    setNuevaVariante({
      colorId: '',
      marcaId: '',
      tallaId: '',
      precioNormal: '',
      precioMayorista: '',
      cantidadMinimaMayorista: '',
      cantidad: ''
    });
    if (categorias[0]?.id) {
      fetchMarcasYTallas(categorias[0].id);
    }
    setIsModalOpen(true);
  };

  const handleOpenEditModal = async (producto) => {
    setIsEditing(true);
    setCurrentProductId(producto.id);
    
    const productoCompleto = await productoApi.getProductoById(producto.id);
    
    setFormData({
      nombre: productoCompleto.nombre || '',
      descripcion: productoCompleto.descripcion || '',
      imagenUrl: productoCompleto.imagenUrl || '',
      categoriaId: producto.categoriaId || categorias[0]?.id || '',
      proveedorId: producto.proveedorId || '',
      mostrarEnWeb: producto.mostrarEnWeb !== undefined ? producto.mostrarEnWeb : true,
      variantes: (productoCompleto.variantes || []).map(v => ({
        id: v.id,
        colorId: v.colorId,
        colorNombre: v.color || '',
        marcaId: v.marcaId,
        marcaNombre: v.marca || '',
        tallaId: v.tallaId,
        tallaValor: v.talla || '',
        precioNormal: v.precioNormal || 0,
        precioMayorista: v.precioMayorista || null,
        cantidadMinimaMayorista: v.cantidadMinimaMayorista || null,
        cantidad: v.cantidadCentral || 0,
        cantidadCentral: v.cantidadCentral || 0,
        cantidadEnTransito: v.cantidadEnTransito || 0
      }))
    });
    
    if (producto.categoriaId) {
      await fetchMarcasYTallas(producto.categoriaId);
    }
    setIsModalOpen(true);
  };

  const handleVerVariantes = (producto) => {
    setSelectedProducto(producto);
    setVariantesModalOpen(true);
  };

  const handleEditarPrecios = (producto) => {
    setSelectedProducto(producto);
    const preciosEdit = producto.variantes.map(v => ({
      varianteId: v.id,
      productoNombre: producto.nombre,
      varianteDesc: `${v.talla} - ${v.color} - ${v.marca}`,
      precioNormalActual: v.precioNormal,
      precioMayoristaActual: v.precioMayorista || 0,
      nuevoPrecioNormal: v.precioNormal,
      nuevoPrecioMayorista: v.precioMayorista || 0
    }));
    setPreciosEditando(preciosEdit);
    setPreciosModalOpen(true);
  };

  const handleEditarStock = (producto, variante) => {
    setStockEditando({
      varianteId: variante.id,
      stockActual: variante.cantidadCentral || 0,
      nuevoStock: variante.cantidadCentral || 0,
      productoNombre: producto.nombre,
      varianteDesc: `${variante.talla} - ${variante.color} - ${variante.marca}`
    });
    setStockModalOpen(true);
  };

  const handleGuardarStock = async () => {
    try {
      await productoApi.actualizarStock(stockEditando.varianteId, stockEditando.nuevoStock);
      showSuccess(`Stock actualizado: ${stockEditando.varianteDesc} ahora tiene ${stockEditando.nuevoStock} unidades`);
      setStockModalOpen(false);
      fetchInventario();
    } catch (error) {
      console.error('Error updating stock:', error);
      showError('Error al actualizar el stock');
    }
  };

  const handleGuardarPrecios = async () => {
    try {
      const items = preciosEditando
        .filter(p => p.nuevoPrecioNormal !== p.precioNormalActual || p.nuevoPrecioMayorista !== p.precioMayoristaActual)
        .map(p => ({
          varianteId: p.varianteId,
          nuevoPrecioNormal: p.nuevoPrecioNormal,
          nuevoPrecioMayorista: p.nuevoPrecioMayorista || null
        }));
      
      if (items.length === 0) {
        showError('No hay cambios para guardar');
        return;
      }
      
      await productoApi.actualizarPrecios(items);
      showSuccess('Precios actualizados correctamente');
      setPreciosModalOpen(false);
      fetchInventario();
    } catch (error) {
      console.error('Error updating prices:', error);
      showError('Error al actualizar los precios');
    }
  };

  const handleCategoriaChange = (e) => {
    const categoriaId = e.target.value;
    setFormData(prev => ({ ...prev, categoriaId }));
    fetchMarcasYTallas(categoriaId);
  };

  const handleVarianteChange = (e) => {
    const { name, value } = e.target;
    setNuevaVariante(prev => ({ ...prev, [name]: value }));
  };

  const addVariante = () => {
    if (!nuevaVariante.colorId) {
      showError('Seleccione un color');
      return;
    }
    if (!nuevaVariante.marcaId) {
      showError('Seleccione una marca');
      return;
    }
    if (!nuevaVariante.tallaId) {
      showError('Seleccione una talla');
      return;
    }
    if (!nuevaVariante.precioNormal || Number(nuevaVariante.precioNormal) <= 0) {
      showError('El precio normal es obligatorio y debe ser mayor a 0');
      return;
    }
    if (!nuevaVariante.cantidad || Number(nuevaVariante.cantidad) < 0) {
      showError('La cantidad inicial es obligatoria');
      return;
    }

    const color = colores.find(c => c.id === nuevaVariante.colorId);
    const marca = marcas.find(m => m.id === nuevaVariante.marcaId);
    const talla = tallas.find(t => t.id === nuevaVariante.tallaId);

    const existe = formData.variantes.some(v => 
      v.colorId === nuevaVariante.colorId && 
      v.marcaId === nuevaVariante.marcaId && 
      v.tallaId === nuevaVariante.tallaId
    );

    if (existe) {
      showError('Ya existe una variante con esta combinacion de color, marca y talla');
      return;
    }

    setFormData(prev => ({
      ...prev,
      variantes: [...prev.variantes, {
        id: null,
        colorId: nuevaVariante.colorId,
        colorNombre: color?.nombre || '',
        marcaId: nuevaVariante.marcaId,
        marcaNombre: marca?.nombre || '',
        tallaId: nuevaVariante.tallaId,
        tallaValor: talla?.valor || '',
        precioNormal: Number(nuevaVariante.precioNormal),
        precioMayorista: nuevaVariante.precioMayorista ? Number(nuevaVariante.precioMayorista) : null,
        cantidadMinimaMayorista: nuevaVariante.cantidadMinimaMayorista ? Number(nuevaVariante.cantidadMinimaMayorista) : null,
        cantidad: Number(nuevaVariante.cantidad),
        cantidadCentral: Number(nuevaVariante.cantidad),
        cantidadEnTransito: 0
      }]
    }));

    setNuevaVariante({
      colorId: '',
      marcaId: '',
      tallaId: '',
      precioNormal: '',
      precioMayorista: '',
      cantidadMinimaMayorista: '',
      cantidad: ''
    });
  };

  const removeVariante = (index) => {
    setFormData(prev => ({
      ...prev,
      variantes: prev.variantes.filter((_, i) => i !== index)
    }));
  };

  const updateVariante = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      variantes: prev.variantes.map((v, i) => 
        i === index ? { ...v, [field]: value } : v
      )
    }));
  };

  const calcularStockTotal = () => {
    return formData.variantes.reduce((total, v) => total + (v.cantidad || 0), 0);
  };

  // Calcular resumen de stock
  const calcularResumenStock = () => {
    let totalUnidades = 0;
    let productosCriticos = 0;
    let productosAgotados = 0;
    
    inventario.forEach(producto => {
      const stockTotal = producto.variantes?.reduce((sum, v) => sum + (v.cantidadCentral || 0), 0) || 0;
      totalUnidades += stockTotal;
      
      const tieneCritico = producto.variantes?.some(v => (v.cantidadCentral || 0) <= 5 && (v.cantidadCentral || 0) > 0);
      const todosAgotados = producto.variantes?.every(v => (v.cantidadCentral || 0) === 0);
      
      if (todosAgotados) productosAgotados++;
      else if (tieneCritico) productosCriticos++;
    });
    
    return { totalUnidades, productosCriticos, productosAgotados };
  };

  const handleSubmit = async () => {
    if (!formData.nombre.trim()) {
      showError('El nombre del producto es obligatorio');
      return;
    }
    if (!formData.categoriaId) {
      showError('Seleccione una categoria');
      return;
    }
    if (formData.variantes.length === 0) {
      showError('Debe agregar al menos una variante');
      return;
    }

    try {
      if (isEditing && currentProductId) {
        const payload = {
          nombre: formData.nombre,
          descripcion: formData.descripcion,
          imagenUrl: formData.imagenUrl,
          mostrarEnWeb: formData.mostrarEnWeb,
          variantes: formData.variantes.map(v => ({
            id: v.id || '00000000-0000-0000-0000-000000000000',
            colorId: v.colorId,
            marcaId: v.marcaId,
            tallaId: v.tallaId,
            precioNormal: v.precioNormal,
            precioMayorista: v.precioMayorista,
            cantidadMinimaMayorista: v.cantidadMinimaMayorista,
            cantidadCentral: v.cantidadCentral || v.cantidad || 0
          }))
        };
        await productoApi.updateCompleto(currentProductId, payload);
        showSuccess('Producto actualizado correctamente');
      } else {
        const payload = {
          nombre: formData.nombre,
          descripcion: formData.descripcion,
          imagenUrl: formData.imagenUrl,
          categoriaId: formData.categoriaId,
          proveedorId: formData.proveedorId || null,
          mostrarEnWeb: formData.mostrarEnWeb,
          variantes: formData.variantes.map(v => ({
            colorId: v.colorId,
            marcaId: v.marcaId,
            tallaId: v.tallaId,
            precioNormal: v.precioNormal,
            precioMayorista: v.precioMayorista,
            cantidadMinimaMayorista: v.cantidadMinimaMayorista,
            cantidad: v.cantidad
          }))
        };
        await productoApi.crear(payload);
        showSuccess('Producto registrado correctamente en el inventario central');
      }
      setIsModalOpen(false);
      fetchInventario();
    } catch (error) {
      console.error('Error saving producto:', error);
      showError(error.response?.data?.message || 'Error al guardar el producto');
    }
  };

  const handleDelete = async (id, nombre) => {
    if (!window.confirm(`Dar de baja "${nombre}"?\n\nEl producto se descontinuara y no estara disponible para nuevas ventas.`)) return;
    try {
      await productoApi.delete(id);
      showSuccess(`Producto "${nombre}" descontinuado`);
      fetchInventario();
    } catch (error) {
      console.error('Error deleting producto:', error);
      showError(error.response?.data?.message || 'Error al eliminar el producto');
    }
  };

  const handleToggleWeb = async (id, mostrarEnWeb, nombre) => {
    try {
      await productoApi.toggleMostrarEnWeb(id);
      showSuccess(`Producto "${nombre}" ${mostrarEnWeb ? 'ocultado del' : 'visible en el'} catalogo web`);
      fetchInventario();
    } catch (error) {
      console.error('Error toggling web visibility:', error);
      showError('Error al cambiar visibilidad en web');
    }
  };

  const resumen = calcularResumenStock();

  return (
    <div className="inventario-container">
      <div className="inventario-header">
        <div>
          <h1>Inventario Global - Almacen Central</h1>
          <p>Gestiona el inventario maestro de la tienda central</p>
          <div className="stock-resumen">
            <span className="stock-resumen-item total">
              Total Stock: {resumen.totalUnidades} unidades
            </span>
            <span className="stock-resumen-item critico">
              Criticos: {resumen.productosCriticos}
            </span>
            <span className="stock-resumen-item agotado">
              Agotados: {resumen.productosAgotados}
            </span>
          </div>
        </div>
        <Button variant="primary" onClick={handleOpenCreateModal}>
          + Nuevo Producto
        </Button>
      </div>

      {successMsg && <div className="alert-success">{successMsg}</div>}
      {errorMsg && <div className="alert-error">{errorMsg}</div>}

      <div className="inventario-info-box">
        <div className="info-icon">i</div>
        <div className="info-content">
          <strong>Informacion del Inventario Central</strong>
          <p>El stock registrado aqui disminuye con ventas y despachos.</p>
        </div>
      </div>

      {loading ? (
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Cargando inventario central...</p>
        </div>
      ) : inventario.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📦</div>
          <h3>No hay productos registrados</h3>
          <p>El inventario central esta vacio.</p>
          <Button variant="primary" onClick={handleOpenCreateModal}>Agregar Producto</Button>
        </div>
      ) : (
        <div className="inventario-table-wrapper">
          <Table
            headers={['Producto', 'Categoria', 'Variantes', '', 'Web', 'Acciones']}
            data={inventario}
            keyExtractor={(item) => item.id}
            renderRow={(item, idx) => {
              const stockTotal = item.variantes?.reduce((sum, v) => sum + (v.cantidadCentral || 0), 0) || 0;
              const hayStockCritico = item.variantes?.some(v => (v.cantidadCentral || 0) <= 5 && (v.cantidadCentral || 0) > 0);
              
              let stockStatus = "normal";
              let stockStatusText = `${stockTotal} unidades`;
              
              if (stockTotal === 0) {
                stockStatus = "agotado";
                stockStatusText = "AGOTADO";
              } else if (hayStockCritico) {
                stockStatus = "critico";
                stockStatusText = `${stockTotal} unidades (CRITICO)`;
              }
              
              return (
                <tr key={item.id}>
                  <td>
                    <div className="producto-nombre">
                      <strong>{item.nombre || "Sin nombre"}</strong>
                      {item.descripcion && <small className="producto-desc">{item.descripcion.substring(0, 60)}...</small>}
                    </div>
                  </td>
                  <td>{item.categoria || "Sin categoria"}</td>
                  <td className="variantes-cell">
                    <div className="variantes-list">
                      {item.variantes?.slice(0, 2).map((v, i) => {
                        let stockClass = "";
                        if ((v.cantidadCentral || 0) <= 5 && (v.cantidadCentral || 0) > 0) stockClass = "stock-critico";
                        else if ((v.cantidadCentral || 0) === 0) stockClass = "stock-agotado";
                        
                        return (
                          <span key={i} className={`variante-badge ${stockClass}`}>
                            {v.talla || "ST"} / {v.color || "N/A"}: {v.cantidadCentral || 0} uds.
                          </span>
                        );
                      })}
                      {item.variantes?.length > 2 && (
                        <span className="variante-mas">+{item.variantes.length - 2} mas</span>
                      )}
                    </div>
                  </td>
                  <td className="stock-cell">
                    <span className={`stock-badge ${stockStatus}`}>
                      {stockStatusText}
                    </span>
                  </td>
                  <td>
                    <span className={`web-badge ${item.mostrarEnWeb ? 'web-visible' : 'web-hidden'}`}>
                      {item.mostrarEnWeb ? 'Visible' : 'Oculto'}
                    </span>
                  </td>
                  <td className="acciones-cell">
                    <div className="acciones-group">
                      <Button size="sm" variant="secondary" onClick={() => handleVerVariantes(item)}>
                        Variantes
                      </Button>
                      <Button size="sm" variant="primary" onClick={() => handleEditarPrecios(item)}>
                        Precios
                      </Button>
                      <Button size="sm" variant="secondary" onClick={() => handleOpenEditModal(item)}>
                        Editar
                      </Button>
                      <Button 
                        size="sm" 
                        variant={item.mostrarEnWeb ? 'warning' : 'success'} 
                        onClick={() => handleToggleWeb(item.id, item.mostrarEnWeb, item.nombre)}
                      >
                        {item.mostrarEnWeb ? 'Ocultar Web' : 'Mostrar Web'}
                      </Button>
                      <Button size="sm" variant="danger" onClick={() => handleDelete(item.id, item.nombre)}>
                        Descontinuar
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            }}
          />
        </div>
      )}

      {/* Modal para ver variantes */}
      <Modal
        isOpen={variantesModalOpen}
        onClose={() => setVariantesModalOpen(false)}
        title={`Variantes de ${selectedProducto?.nombre}`}
        size="lg"
        footer={<Button variant="secondary" onClick={() => setVariantesModalOpen(false)}>Cerrar</Button>}
      >
        <div className="variantes-detalle">
          <div className="variantes-info-header">
            <p>Este producto tiene {selectedProducto?.variantes?.length || 0} variantes.</p>
          </div>
          <div className="variantes-detalle-grid">
            {selectedProducto?.variantes?.map((v, idx) => (
              <div key={idx} className="variante-detalle-card">
                <div className="detalle-header">
                  <span className="detalle-talla">{v.talla || "ST"}</span>
                  <span className="detalle-color">{v.color || "N/A"}</span>
                  <span className="detalle-marca">{v.marca || "N/A"}</span>
                </div>
                <div className="detalle-body">
                  <div className="detalle-precio">
                    <span>Precio Normal:</span>
                    <strong>{v.precioNormal} Bs.</strong>
                  </div>
                  {v.precioMayorista && (
                    <div className="detalle-precio-mayor">
                      <span>Precio Mayorista:</span>
                      <strong>{v.precioMayorista} Bs.</strong>
                      <small>(minimo {v.cantidadMinimaMayorista} uds.)</small>
                    </div>
                  )}
                  <div className="detalle-stock">
                    <span>Stock Central:</span>
                    <strong className={(v.cantidadCentral || 0) <= 5 ? 'stock-critico' : ''}>
                      {v.cantidadCentral || 0} unidades
                    </strong>
                    {(v.cantidadCentral || 0) <= 5 && (v.cantidadCentral || 0) > 0 && (
                      <span className="critico-label">Critico</span>
                    )}
                    {(v.cantidadCentral || 0) === 0 && (
                      <span className="agotado-label">Agotado</span>
                    )}
                  </div>
                  {v.cantidadEnTransito > 0 && (
                    <div className="detalle-transito">
                      <span>En Transito:</span>
                      <strong>{v.cantidadEnTransito} unidades</strong>
                    </div>
                  )}
                  <div className="detalle-actions">
                    <Button size="sm" variant="secondary" onClick={() => handleEditarStock(selectedProducto, v)}>
                      Editar Stock
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="variantes-nota">
            <strong>Nota:</strong> El stock central disminuye con ventas y despachos.
          </div>
        </div>
      </Modal>

      {/* Modal para editar precios */}
      <Modal
        isOpen={preciosModalOpen}
        onClose={() => setPreciosModalOpen(false)}
        title={`Editar Precios - ${selectedProducto?.nombre}`}
        size="lg"
        footer={
          <div className="modal-buttons">
            <Button variant="secondary" onClick={() => setPreciosModalOpen(false)}>Cancelar</Button>
            <Button variant="primary" onClick={handleGuardarPrecios}>Guardar</Button>
          </div>
        }
      >
        <div className="precios-edicion">
          <p className="precios-info">Los precios son globales. Al actualizarlos, todas las sucursales veran el cambio.</p>
          <div className="precios-lista">
            {preciosEditando.map((p, idx) => (
              <div key={idx} className="precio-item">
                <div className="precio-producto-info">
                  <strong>{p.varianteDesc}</strong>
                </div>
                <div className="precio-campos">
                  <div className="campo-precio">
                    <label>Precio Normal (Bs.)</label>
                    <input
                      type="number"
                      value={p.nuevoPrecioNormal}
                      onChange={(e) => {
                        const nuevos = [...preciosEditando];
                        nuevos[idx].nuevoPrecioNormal = Number(e.target.value);
                        setPreciosEditando(nuevos);
                      }}
                      step="0.01"
                      min="0"
                    />
                  </div>
                  <div className="campo-precio">
                    <label>Precio Mayorista (Bs.)</label>
                    <input
                      type="number"
                      value={p.nuevoPrecioMayorista || ''}
                      onChange={(e) => {
                        const nuevos = [...preciosEditando];
                        nuevos[idx].nuevoPrecioMayorista = e.target.value ? Number(e.target.value) : null;
                        setPreciosEditando(nuevos);
                      }}
                      step="0.01"
                      min="0"
                      placeholder="Opcional"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Modal>

      {/* Modal para editar stock */}
      <Modal
        isOpen={stockModalOpen}
        onClose={() => setStockModalOpen(false)}
        title="Editar Stock Central"
        size="sm"
        footer={
          <div className="modal-buttons">
            <Button variant="secondary" onClick={() => setStockModalOpen(false)}>Cancelar</Button>
            <Button variant="primary" onClick={handleGuardarStock}>Guardar</Button>
          </div>
        }
      >
        <div className="stock-edicion">
          <div className="stock-info">
            <p><strong>Producto:</strong> {stockEditando.productoNombre}</p>
            <p><strong>Variante:</strong> {stockEditando.varianteDesc}</p>
            <p><strong>Stock Actual:</strong> {stockEditando.stockActual} uds.</p>
          </div>
          <div className="form-field">
            <label>Nuevo Stock (unidades)</label>
            <input
              type="number"
              min="0"
              value={stockEditando.nuevoStock}
              onChange={(e) => setStockEditando(prev => ({ ...prev, nuevoStock: Number(e.target.value) }))}
            />
          </div>
          <div className="stock-nota">
            <strong>Nota:</strong> Este stock disminuye automaticamente con ventas y despachos.
          </div>
        </div>
      </Modal>

      {/* Modal para crear/editar producto */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={isEditing ? "Editar Producto" : "Nuevo Producto"}
        size="xl"
        footer={
          <div className="modal-buttons">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>Cancelar</Button>
            <Button variant="primary" onClick={handleSubmit}>
              {isEditing ? 'Actualizar' : 'Registrar'}
            </Button>
          </div>
        }
      >
        <div className="inventario-form">
          <div className="form-section">
            <h4>Informacion General</h4>
            <div className="form-row">
              <div className="form-field full-width">
                <label>Nombre del Producto *</label>
                <input
                  type="text"
                  value={formData.nombre}
                  onChange={(e) => setFormData(prev => ({ ...prev, nombre: e.target.value }))}
                  placeholder="Ej: Pantalon Tactico"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-field">
                <label>Categoria *</label>
                <select value={formData.categoriaId} onChange={handleCategoriaChange}>
                  <option value="">Seleccione una categoria</option>
                  {categorias.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.nombre}</option>
                  ))}
                </select>
              </div>
              <div className="form-field checkbox-field">
                <label>
                  <input
                    type="checkbox"
                    checked={formData.mostrarEnWeb}
                    onChange={(e) => setFormData(prev => ({ ...prev, mostrarEnWeb: e.target.checked }))}
                  />
                  Mostrar en catalogo web
                </label>
              </div>
            </div>

            <div className="form-row">
              <div className="form-field full-width">
                <label>Imagen URL</label>
                <input
                  type="text"
                  value={formData.imagenUrl}
                  onChange={(e) => setFormData(prev => ({ ...prev, imagenUrl: e.target.value }))}
                  placeholder="https://ejemplo.com/imagen.jpg"
                />
              </div>
            </div>

            <div className="form-field full-width">
              <label>Descripcion</label>
              <TinyMCEEditor
                value={formData.descripcion}
                onChange={(val) => setFormData(prev => ({ ...prev, descripcion: val }))}
                placeholder="Descripcion del producto..."
              />
            </div>
          </div>

          <div className="form-section">
            <h4>Variantes</h4>
            <p className="section-hint">Cada variante combina talla, color y marca.</p>

            <div className="variante-form">
              <div className="form-row">
                <div className="form-field">
                  <label>Color</label>
                  <select name="colorId" value={nuevaVariante.colorId} onChange={handleVarianteChange}>
                    <option value="">Seleccione color</option>
                    {colores.map(color => (
                      <option key={color.id} value={color.id}>{color.nombre}</option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label>Marca</label>
                  <select name="marcaId" value={nuevaVariante.marcaId} onChange={handleVarianteChange} disabled={!formData.categoriaId}>
                    <option value="">Seleccione marca</option>
                    {marcas.map(marca => (
                      <option key={marca.id} value={marca.id}>{marca.nombre}</option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label>Talla</label>
                  <select name="tallaId" value={nuevaVariante.tallaId} onChange={handleVarianteChange} disabled={!formData.categoriaId}>
                    <option value="">Seleccione talla</option>
                    {tallas.map(talla => (
                      <option key={talla.id} value={talla.id}>{talla.valor}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-field">
                  <label>Precio Normal (Bs.) *</label>
                  <input
                    type="number"
                    name="precioNormal"
                    value={nuevaVariante.precioNormal}
                    onChange={handleVarianteChange}
                    placeholder="0.00"
                    step="0.01"
                  />
                </div>
                <div className="form-field">
                  <label>Precio Mayorista (Bs.)</label>
                  <input
                    type="number"
                    name="precioMayorista"
                    value={nuevaVariante.precioMayorista}
                    onChange={handleVarianteChange}
                    placeholder="Opcional"
                    step="0.01"
                  />
                </div>
                <div className="form-field">
                  <label>Cantidad Minima Mayorista</label>
                  <input
                    type="number"
                    name="cantidadMinimaMayorista"
                    value={nuevaVariante.cantidadMinimaMayorista}
                    onChange={handleVarianteChange}
                    placeholder="Ej: 6"
                  />
                </div>
                <div className="form-field">
                  <label>Cantidad Inicial *</label>
                  <input
                    type="number"
                    name="cantidad"
                    value={nuevaVariante.cantidad}
                    onChange={handleVarianteChange}
                    placeholder="0"
                  />
                </div>
                <div className="form-field add-button">
                  <Button variant="secondary" onClick={addVariante}>+ Agregar</Button>
                </div>
              </div>
            </div>

            {formData.variantes.length > 0 && (
              <div className="variantes-listado">
                <div className="listado-header">
                  <h5>Variantes ({formData.variantes.length})</h5>
                  <div className="stock-total">Stock total: {calcularStockTotal()} uds.</div>
                </div>
                <div className="variantes-grid">
                  {formData.variantes.map((v, idx) => (
                    <div key={idx} className="variante-card">
                      <div className="variante-info">
                        <span className="variante-color">{v.colorNombre}</span>
                        <span className="variante-marca">{v.marcaNombre}</span>
                        <span className="variante-talla">{v.tallaValor}</span>
                        <div className="variante-precio-editar">
                          <input
                            type="number"
                            value={v.precioNormal}
                            onChange={(e) => updateVariante(idx, 'precioNormal', Number(e.target.value))}
                            placeholder="Precio"
                          />
                          <span>Bs.</span>
                        </div>
                        <div className="variante-stock-editar">
                          <input
                            type="number"
                            value={v.cantidad}
                            onChange={(e) => updateVariante(idx, 'cantidad', Number(e.target.value))}
                            placeholder="Stock"
                          />
                          <span>uds.</span>
                        </div>
                      </div>
                      <button className="remove-variante" onClick={() => removeVariante(idx)}>✖</button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="variantes-nota-form">
              <strong>Nota:</strong> El stock registrado aqui es el stock inicial en el almacen central.
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Inventario;