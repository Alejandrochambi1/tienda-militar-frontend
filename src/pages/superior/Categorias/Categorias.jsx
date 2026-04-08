import React, { useState, useCallback } from 'react';
import Table from '../../../components/ui/Table/Table';
import Button from '../../../components/ui/Button/Button';
import Modal from '../../../components/ui/Modal/Modal';
import { useAtributos } from '../../../hooks/useAtributos';
import { atributosApi } from '../../../api/atributosApi';
import './Categorias.css';

const Categorias = () => {
  const { categorias, colores, fetchGlobalAttributes } = useAtributos();
  const [activeTab, setActiveTab] = useState('categorias');
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentEditId, setCurrentEditId] = useState(null);
  const [nuevoItem, setNuevoItem] = useState({ tipo: '', nombre: '', categoriaId: '', codigoHexadecimal: '' });
  const [tallasList, setTallasList] = useState([]);
  const [marcasList, setMarcasList] = useState([]);
  const [selectedCat, setSelectedCat] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const showError = (msg) => {
    setErrorMsg(msg);
    setTimeout(() => setErrorMsg(''), 3000);
  };

  const fetchMarcasYTallas = useCallback(async (catId) => {
    setLoading(true);
    try {
      const [marcas, tallas] = await Promise.all([
        atributosApi.getMarcasPorCategoria(catId),
        atributosApi.getTallasPorCategoria(catId)
      ]);
      setMarcasList(marcas || []);
      setTallasList(tallas || []);
      const categoriaSeleccionada = categorias.find(c => c.id === catId);
      setSelectedCat(categoriaSeleccionada);
    } catch (error) {
      console.error('Error fetching marcas/tallas:', error);
      showError('Error al cargar marcas y tallas');
    } finally {
      setLoading(false);
    }
  }, [categorias]);

  const handleOpenModal = (tipo, item = null) => {
    if (tipo === 'marca' && !selectedCat) {
      showError('Primero seleccione una categoria');
      return;
    }
    if (tipo === 'talla' && !selectedCat) {
      showError('Primero seleccione una categoria');
      return;
    }

    if (item) {
      setEditMode(true);
      setCurrentEditId(item.id);
      if (tipo === 'color') {
        setNuevoItem({ tipo, nombre: item.nombre, categoriaId: '', codigoHexadecimal: item.codigoHexadecimal || '' });
      } else {
        setNuevoItem({ tipo, nombre: item.nombre, categoriaId: selectedCat?.id || '', codigoHexadecimal: '' });
      }
    } else {
      setEditMode(false);
      setCurrentEditId(null);
      setNuevoItem({ tipo, nombre: '', categoriaId: selectedCat?.id || '', codigoHexadecimal: '' });
    }
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    if (!nuevoItem.nombre.trim()) {
      showError('El nombre es obligatorio');
      return;
    }

    try {
      if (nuevoItem.tipo === 'categoria') {
        if (editMode) {
          await atributosApi.updateCategoria(currentEditId, { nombre: nuevoItem.nombre });
          showSuccess('Categoria actualizada correctamente');
        } else {
          await atributosApi.createCategoria({ nombre: nuevoItem.nombre });
          showSuccess('Categoria creada correctamente');
        }
        fetchGlobalAttributes();
      } 
      else if (nuevoItem.tipo === 'color') {
        const colorData = {
          nombre: nuevoItem.nombre,
          codigoHexadecimal: nuevoItem.codigoHexadecimal || '#000000'
        };
        if (editMode) {
          await atributosApi.updateColor(currentEditId, colorData);
          showSuccess('Color actualizado correctamente');
        } else {
          await atributosApi.createColor(colorData);
          showSuccess('Color creado correctamente');
        }
        fetchGlobalAttributes();
      } 
      else if (nuevoItem.tipo === 'marca' && nuevoItem.categoriaId) {
        if (editMode) {
          await atributosApi.updateMarca(currentEditId, { nombre: nuevoItem.nombre });
          showSuccess('Marca actualizada correctamente');
        } else {
          await atributosApi.createMarca({ nombre: nuevoItem.nombre, categoriaId: nuevoItem.categoriaId });
          showSuccess('Marca creada correctamente');
        }
        fetchMarcasYTallas(nuevoItem.categoriaId);
      } 
      else if (nuevoItem.tipo === 'talla' && nuevoItem.categoriaId) {
        if (editMode) {
          await atributosApi.updateTalla(currentEditId, { valor: nuevoItem.nombre });
          showSuccess('Talla actualizada correctamente');
        } else {
          await atributosApi.createTalla({ valor: nuevoItem.nombre, categoriaId: nuevoItem.categoriaId });
          showSuccess('Talla creada correctamente');
        }
        fetchMarcasYTallas(nuevoItem.categoriaId);
      }
      setModalOpen(false);
    } catch (error) {
      console.error('Error saving:', error);
      showError(error.response?.data?.message || 'Error al guardar. Verifique que no este duplicado.');
    }
  };

  const handleDeleteItem = async (tipo, id, nombre) => {
    if (!window.confirm(`¿Eliminar ${tipo} "${nombre}"?`)) return;
    try {
      if (tipo === 'marca') {
        await atributosApi.deleteMarca(id);
        showSuccess('Marca eliminada correctamente');
        fetchMarcasYTallas(selectedCat?.id);
      } else if (tipo === 'talla') {
        await atributosApi.deleteTalla(id);
        showSuccess('Talla eliminada correctamente');
        fetchMarcasYTallas(selectedCat?.id);
      } else if (tipo === 'color') {
        await atributosApi.deleteColor(id);
        showSuccess('Color eliminado correctamente');
        fetchGlobalAttributes();
      }
    } catch (error) {
      console.error('Error deleting:', error);
      showError(error.response?.data?.message || 'Error al eliminar');
    }
  };

  const getModalTitle = () => {
    const action = editMode ? 'Editar' : 'Nuevo';
    const tipoMap = {
      categoria: 'Categoria',
      color: 'Color',
      marca: 'Marca',
      talla: 'Talla'
    };
    return `${action} ${tipoMap[nuevoItem.tipo] || ''}`;
  };

  return (
    <div className="categorias-container">
      <div className="categorias-header">
        <div>
          <h1>Gestion de Categorias y Atributos</h1>
          <p>Administra las categorias, marcas, tallas y colores del sistema</p>
        </div>
      </div>

      {successMsg && <div className="alert-success">{successMsg}</div>}
      {errorMsg && <div className="alert-error">{errorMsg}</div>}

      <div className="categorias-tabs">
        <button 
          className={`tab-btn ${activeTab === 'categorias' ? 'active' : ''}`}
          onClick={() => setActiveTab('categorias')}
        >
          Categorias y Variantes
        </button>
        <button 
          className={`tab-btn ${activeTab === 'colores' ? 'active' : ''}`}
          onClick={() => setActiveTab('colores')}
        >
          Colores Globales
        </button>
      </div>

      {activeTab === 'colores' && (
        <div className="colores-panel">
          <div className="panel-header">
            <h3>Colores disponibles</h3>
            <Button size="sm" variant="primary" onClick={() => handleOpenModal('color')}>
              + Nuevo Color
            </Button>
          </div>
          <div className="colores-grid">
            {colores.map(color => (
              <div key={color.id} className="color-card">
                <div 
                  className="color-preview" 
                  style={{ backgroundColor: color.codigoHexadecimal || '#cccccc' }}
                />
                <span className="color-name">{color.nombre}</span>
                <div className="color-actions">
                  <Button size="sm" variant="secondary" onClick={() => handleOpenModal('color', color)}>
                    Editar
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => handleDeleteItem('color', color.id, color.nombre)}>
                    Eliminar
                  </Button>
                </div>
              </div>
            ))}
            {colores.length === 0 && (
              <div className="empty-state">No hay colores configurados</div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'categorias' && (
        <div className="categorias-layout">
          <div className="categorias-list">
            <div className="panel-header">
              <h3>Categorias</h3>
              <Button size="sm" variant="primary" onClick={() => handleOpenModal('categoria')}>
                + Nueva Categoria
              </Button>
            </div>
            <div className="categorias-items">
              {categorias.map(cat => (
                <div 
                  key={cat.id} 
                  className={`categoria-item ${selectedCat?.id === cat.id ? 'selected' : ''}`}
                  onClick={() => fetchMarcasYTallas(cat.id)}
                >
                  <span className="categoria-icon">📁</span>
                  <span className="categoria-nombre">{cat.nombre}</span>
                  {cat.descripcion && <span className="categoria-desc">{cat.descripcion}</span>}
                </div>
              ))}
            </div>
          </div>

          <div className="atributos-panel">
            {selectedCat ? (
              <>
                <div className="panel-header">
                  <h3>Atributos para: {selectedCat.nombre}</h3>
                </div>
                <div className="atributos-grid">
                  <div className="atributo-section">
                    <div className="section-header">
                      <h4>Marcas</h4>
                      <Button size="sm" variant="primary" onClick={() => handleOpenModal('marca')}>
                        + Marca
                      </Button>
                    </div>
                    <div className="atributo-list">
                      {marcasList.map(marca => (
                        <div key={marca.id} className="atributo-item">
                          <span>{marca.nombre}</span>
                          <div className="item-actions">
                            <button 
                              className="action-edit"
                              onClick={() => handleOpenModal('marca', marca)}
                              title="Editar"
                            >
                              
                            </button>
                            <button 
                              className="action-delete"
                              onClick={() => handleDeleteItem('marca', marca.id, marca.nombre)}
                              title="Eliminar"
                            >
                              
                            </button>
                          </div>
                        </div>
                      ))}
                      {marcasList.length === 0 && (
                        <div className="empty-message">No hay marcas configuradas</div>
                      )}
                    </div>
                  </div>

                  <div className="atributo-section">
                    <div className="section-header">
                      <h4>Tallas</h4>
                      <Button size="sm" variant="primary" onClick={() => handleOpenModal('talla')}>
                        + Talla
                      </Button>
                    </div>
                    <div className="atributo-list tallas-list">
                      {tallasList.map(talla => (
                        <div key={talla.id} className="atributo-item">
                          <span className="talla-valor">{talla.valor}</span>
                          <div className="item-actions">
                            <button 
                              className="action-edit"
                              onClick={() => handleOpenModal('talla', talla)}
                              title="Editar"
                            >
                              
                            </button>
                            <button 
                              className="action-delete"
                              onClick={() => handleDeleteItem('talla', talla.id, talla.valor)}
                              title="Eliminar"
                            >
                              
                            </button>
                          </div>
                        </div>
                      ))}
                      {tallasList.length === 0 && (
                        <div className="empty-message">No hay tallas configuradas</div>
                      )}
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="select-hint">
                <div className="hint-icon">👈</div>
                <p>Seleccione una categoria para ver y editar sus atributos</p>
              </div>
            )}
          </div>
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={getModalTitle()}
        size="md"
        footer={
          <div className="modal-buttons">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancelar</Button>
            <Button variant="primary" onClick={handleSubmit}>Guardar</Button>
          </div>
        }
      >
        <div className="modal-form">
          <div className="form-field">
            <label>Nombre / Valor *</label>
            <input 
              type="text" 
              value={nuevoItem.nombre} 
              onChange={e => setNuevoItem({...nuevoItem, nombre: e.target.value})} 
              placeholder={
                nuevoItem.tipo === 'categoria' ? 'Ej: Indumentaria' :
                nuevoItem.tipo === 'color' ? 'Ej: Rojo, Azul, Verde' :
                nuevoItem.tipo === 'marca' ? 'Ej: Nike, Adidas' :
                'Ej: S, M, L, XL, 40, 42'
              }
            />
          </div>
          {nuevoItem.tipo === 'color' && (
            <div className="form-field">
              <label>Color Hexadecimal (opcional)</label>
              <div className="color-input-group">
                <input 
                  type="color" 
                  value={nuevoItem.codigoHexadecimal || '#000000'} 
                  onChange={e => setNuevoItem({...nuevoItem, codigoHexadecimal: e.target.value})}
                  className="color-picker"
                />
                <input 
                  type="text" 
                  value={nuevoItem.codigoHexadecimal || ''} 
                  onChange={e => setNuevoItem({...nuevoItem, codigoHexadecimal: e.target.value})}
                  placeholder="#RRGGBB"
                />
              </div>
            </div>
          )}
          <div className="form-hint">
            {nuevoItem.tipo === 'categoria' && 'Las categorias principales son: Indumentaria, Calzados, Accesorios'}
            {nuevoItem.tipo === 'color' && 'El codigo hexadecimal es opcional, se usara para mostrar el color en la web'}
            {nuevoItem.tipo === 'marca' && 'Las marcas estan asociadas a una categoria especifica'}
            {nuevoItem.tipo === 'talla' && 'Para calzados use numeros (35-46), para indumentaria use letras (S-XL)'}
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Categorias;