import React, { useState, useEffect, useCallback } from 'react';
import Table from '../../../components/ui/Table/Table';
import Button from '../../../components/ui/Button/Button';
import Modal from '../../../components/ui/Modal/Modal';
import { atributosApi } from '../../../api/atributosApi';
import './Descuentos.css';

/**
 * Componente para la gestión de reglas de descuento (G8)
 * Permite al Admin crear, editar y eliminar reglas de descuento
 * que se aplican automáticamente en ventas sin factura
 */
const Descuentos = () => {
  // Estados del componente
  const [descuentos, setDescuentos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDescuento, setEditingDescuento] = useState(null);
  const [formData, setFormData] = useState({ 
    cantidadMinima: '', 
    porcentajeDescuento: '' 
  });
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  /**
   * Carga la lista de descuentos desde el backend
   */
  const fetchDescuentos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await atributosApi.getDescuentos();
      // Ordenar por cantidad minima ascendente
      const sortedData = [...data].sort((a, b) => a.cantidadMinima - b.cantidadMinima);
      setDescuentos(sortedData);
    } catch (error) {
      console.error("Error fetching descuentos:", error);
      setError(error?.response?.data?.message || 'Error al cargar los descuentos');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDescuentos();
  }, [fetchDescuentos]);

  /**
   * Abre el modal para crear una nueva regla
   */
  const handleOpenCreateModal = () => {
    setEditingDescuento(null);
    setFormData({ cantidadMinima: '', porcentajeDescuento: '' });
    setIsModalOpen(true);
    setError(null);
  };

  /**
   * Abre el modal para editar una regla existente
   * @param {Object} descuento - Regla a editar
   */
  const handleOpenEditModal = (descuento) => {
    setEditingDescuento(descuento);
    setFormData({
      cantidadMinima: descuento.cantidadMinima,
      porcentajeDescuento: descuento.porcentajeDescuento
    });
    setIsModalOpen(true);
    setError(null);
  };

  /**
   * Valida y guarda la regla de descuento (crear o actualizar)
   */
  const handleSubmit = async () => {
    // Validaciones
    if (!formData.cantidadMinima || formData.cantidadMinima <= 0) {
      setError('El monto mínimo debe ser mayor a 0');
      return;
    }
    if (!formData.porcentajeDescuento || formData.porcentajeDescuento <= 0) {
      setError('El porcentaje de descuento debe ser mayor a 0');
      return;
    }
    if (formData.porcentajeDescuento > 100) {
      setError('El porcentaje de descuento no puede superar el 100%');
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingDescuento) {
        await atributosApi.updateDescuento(editingDescuento.id, {
          cantidadMinima: Number(formData.cantidadMinima),
          porcentajeDescuento: Number(formData.porcentajeDescuento)
        });
        setSuccess('Regla de descuento actualizada correctamente');
      } else {
        // Verificar si ya existe una regla con el mismo monto minimo
        const existe = descuentos.some(d => d.cantidadMinima === Number(formData.cantidadMinima));
        if (existe) {
          setError('Ya existe una regla con este monto minimo');
          setIsSubmitting(false);
          return;
        }
        await atributosApi.createDescuento({
          cantidadMinima: Number(formData.cantidadMinima),
          porcentajeDescuento: Number(formData.porcentajeDescuento)
        });
        setSuccess('Nueva regla de descuento creada correctamente');
      }
      setIsModalOpen(false);
      fetchDescuentos();
      setTimeout(() => setSuccess(null), 3000);
    } catch (error) {
      console.error("Error saving descuento:", error);
      setError(error?.response?.data?.message || 'Error al guardar la regla de descuento');
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * Elimina una regla de descuento
   * @param {string} id - ID de la regla a eliminar
   */
  const handleDelete = async (id) => {
    if (window.confirm('¿Estas seguro de eliminar esta regla de descuento?\n\nEsta accion no se puede deshacer.')) {
      try {
        await atributosApi.deleteDescuento(id);
        setSuccess('Regla de descuento eliminada correctamente');
        fetchDescuentos();
        setTimeout(() => setSuccess(null), 3000);
      } catch (error) {
        console.error("Error deleting descuento:", error);
        setError(error?.response?.data?.message || 'Error al eliminar la regla de descuento');
      }
    }
  };

  /**
   * Calcula el descuento para un monto de ejemplo
   * @param {number} porcentaje - Porcentaje de descuento
   * @param {number} montoEjemplo - Monto de ejemplo (default 1000)
   * @returns {number} - Monto de descuento
   */
  const calcularDescuentoEjemplo = (porcentaje, montoEjemplo = 1000) => {
    return (porcentaje * montoEjemplo) / 100;
  };

  const headers = ['Monto Minimo (Bs.)', 'Porcentaje Descuento (%)', 'Descuento Aplicado (Bs.)', 'Acciones'];

  return (
    <div className="descuentos-container">
      {/* Header de la pagina */}
      <div className="descuentos-header">
        <div className="descuentos-title-section">
          <h1 className="descuentos-title">Reglas de Descuento</h1>
          <p className="descuentos-subtitle">
            Configura los descuentos automaticos para ventas sin factura
          </p>
        </div>
        <Button 
          variant="primary" 
          onClick={handleOpenCreateModal}
          icon="➕"
        >
          Nueva Regla
        </Button>
      </div>

      {/* Mensajes de exito */}
      {success && (
        <div className="descuentos-alert success">
          <span className="alert-icon"></span>
          <span>{success}</span>
        </div>
      )}

      {/* Mensajes de error */}
      {error && (
        <div className="descuentos-alert error">
          <span className="alert-icon"></span>
          <span>{error}</span>
        </div>
      )}

      {/* Contenido principal */}
      {loading ? (
        <div className="descuentos-loading">
          <div className="spinner"></div>
          <p>Cargando reglas de descuento...</p>
        </div>
      ) : descuentos.length === 0 ? (
        <div className="descuentos-empty">
          <div className="empty-icon"></div>
          <h3>No hay reglas de descuento</h3>
          <p>Comienza creando tu primera regla de descuento.</p>
          <Button variant="primary" onClick={handleOpenCreateModal}>
            Crear primera regla
          </Button>
        </div>
      ) : (
        <div className="descuentos-table-wrapper">
          <Table
            headers={headers}
            data={descuentos}
            keyExtractor={(item) => item.id}
            renderRow={(item, idx) => {
              const descuentoEjemplo = calcularDescuentoEjemplo(item.porcentajeDescuento);
              return (
                <tr key={item.id} className="descuentos-row">
                  <td className="cell-monto">
                    <span className="monto-badge">≥ {item.cantidadMinima.toLocaleString()} Bs.</span>
                  </td>
                  <td className="cell-porcentaje">
                    <span className="porcentaje-badge">{item.porcentajeDescuento}%</span>
                  </td>
                  <td className="cell-descuento">
                    <span className="descuento-ejemplo">
                      {descuentoEjemplo.toFixed(2)} Bs.
                      <small>(ejemplo con 1000 Bs.)</small>
                    </span>
                  </td>
                  <td className="cell-acciones">
                    <div className="acciones-group">
                      <Button 
                        size="sm" 
                        variant="secondary" 
                        onClick={() => handleOpenEditModal(item)}
                        icon=""
                      >
                        Editar
                      </Button>
                      <Button 
                        size="sm" 
                        variant="danger" 
                        onClick={() => handleDelete(item.id)}
                        icon=""
                      >
                        Eliminar
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            }}
          />
        </div>
      )}

      {/* Modal para crear/editar */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setError(null);
        }}
        title={editingDescuento ? "Editar Regla de Descuento" : "Nueva Regla de Descuento"}
        size="md"
        footer={
          <div className="modal-footer-buttons">
            <Button 
              variant="secondary" 
              onClick={() => setIsModalOpen(false)}
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <Button 
              variant="primary" 
              onClick={handleSubmit}
              loading={isSubmitting}
              disabled={isSubmitting}
            >
              {editingDescuento ? 'Actualizar' : 'Guardar'}
            </Button>
          </div>
        }
      >
        <div className="descuentos-form">
          <div className="form-field">
            <label className="form-label">
              Monto Minimo (Bs.)
              <span className="required">*</span>
            </label>
            <input
              type="number"
              className="form-input"
              value={formData.cantidadMinima}
              onChange={(e) => setFormData({ ...formData, cantidadMinima: e.target.value })}
              placeholder="Ej: 105"
              min="1"
              step="1"
            />
            <small className="form-hint">
              A partir de este monto se aplicara el descuento automaticamente
            </small>
          </div>

          <div className="form-field">
            <label className="form-label">
              Porcentaje de Descuento (%)
              <span className="required">*</span>
            </label>
            <input
              type="number"
              className="form-input"
              value={formData.porcentajeDescuento}
              onChange={(e) => setFormData({ ...formData, porcentajeDescuento: e.target.value })}
              placeholder="Ej: 5"
              min="1"
              max="100"
              step="1"
            />
            <small className="form-hint">
              Porcentaje que se restara del total de la venta (maximo 100%)
            </small>
          </div>

          {/* Vista previa del descuento */}
          {formData.cantidadMinima && formData.porcentajeDescuento && (
            <div className="form-preview">
              <div className="preview-title">Vista previa</div>
              <div className="preview-content">
                <div className="preview-item">
                  <span>Compra de 100 Bs.:</span>
                  <strong>{calcularDescuentoEjemplo(Number(formData.porcentajeDescuento), 100).toFixed(2)} Bs. de descuento</strong>
                </div>
                <div className="preview-item">
                  <span>Compra de 500 Bs.:</span>
                  <strong>{calcularDescuentoEjemplo(Number(formData.porcentajeDescuento), 500).toFixed(2)} Bs. de descuento</strong>
                </div>
                <div className="preview-item highlight">
                  <span>Compra de 1000 Bs.:</span>
                  <strong>{calcularDescuentoEjemplo(Number(formData.porcentajeDescuento)).toFixed(2)} Bs. de descuento</strong>
                </div>
              </div>
            </div>
          )}

          <div className="form-info">
            <div className="info-icon"></div>
            <div className="info-text">
              <strong>Nota:</strong> Estas reglas se aplican automaticamente solo en ventas SIN FACTURA.
              Las ventas con factura no tienen descuentos automaticos.
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Descuentos;