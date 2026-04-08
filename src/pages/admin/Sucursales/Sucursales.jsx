import React, { useState, useEffect } from 'react';
import Table from '../../../components/ui/Table/Table';
import Button from '../../../components/ui/Button/Button';
import Modal from '../../../components/ui/Modal/Modal';
import { sucursalApi } from '../../../api/sucursalApi';
import './Sucursales.css';

const DEPARTAMENTOS = [
  { value: 1, label: 'Cochabamba' },
  { value: 2, label: 'Santa Cruz' },
  { value: 3, label: 'Tarija' },
  { value: 4, label: 'Potosi' },
  { value: 5, label: 'Beni' },
  { value: 6, label: 'Pando' },
  { value: 7, label: 'Chuquisaca' },
  { value: 8, label: 'La Paz' },
  { value: 9, label: 'Oruro' }
];

const Sucursales = () => {
  const [sucursales, setSucursales] = useState([]);
  const [isModalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    direccion: '',
    telefono: '',
    departamento: 1,
    esCentral: false
  });
  const [editingId, setEditingId] = useState(null);

  const fetchSucursales = async () => {
    try {
      setLoading(true);
      const data = await sucursalApi.getTodas();
      setSucursales(data);
    } catch (e) {
      console.error('Error fetching sucursales:', e);
      setErrorMsg('Error al cargar las sucursales');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSucursales();
  }, []);

  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const showError = (msg) => {
    setErrorMsg(msg);
    setTimeout(() => setErrorMsg(''), 3000);
  };

  const handleSubmit = async () => {
    if (!formData.nombre || !formData.direccion || !formData.telefono) {
      showError('Nombre, Direccion y Telefono son campos obligatorios');
      return;
    }
    
    try {
      if (editingId) {
        // Para editar, solo enviamos los campos permitidos por el backend
        const updatePayload = {
          nombre: formData.nombre,
          descripcion: formData.descripcion || '',
          direccion: formData.direccion,
          telefono: formData.telefono,
          estado: formData.estado || 1
        };
        await sucursalApi.update(editingId, updatePayload);
        showSuccess('Sucursal actualizada correctamente');
      } else {
        // Para crear, aseguramos que departamento sea un numero
        const createPayload = {
          nombre: formData.nombre,
          descripcion: formData.descripcion || '',
          direccion: formData.direccion,
          telefono: formData.telefono,
          departamento: Number(formData.departamento),
          esCentral: Boolean(formData.esCentral)
        };
        await sucursalApi.create(createPayload);
        showSuccess('Nueva sucursal creada correctamente');
      }
      setModalOpen(false);
      fetchSucursales();
      resetForm();
    } catch (e) {
      console.error('Error saving sucursal:', e);
      const errorMessage = e.response?.data?.message || e.response?.data?.title || 'Error desconocido al guardar';
      showError(errorMessage);
    }
  };

  const resetForm = () => {
    setFormData({
      nombre: '',
      descripcion: '',
      direccion: '',
      telefono: '',
      departamento: 1,
      esCentral: false
    });
    setEditingId(null);
  };

  const handleEdit = (item) => {
    let departamentoValue = 1;
    if (typeof item.departamento === 'number') {
      departamentoValue = item.departamento;
    } else if (typeof item.departamento === 'string') {
      const found = DEPARTAMENTOS.find(d => d.label === item.departamento);
      departamentoValue = found ? found.value : 1;
    }
    
    setEditingId(item.id);
    setFormData({
      nombre: item.nombre || '',
      descripcion: item.descripcion || '',
      direccion: item.direccion || '',
      telefono: item.telefono || '',
      departamento: departamentoValue,
      esCentral: item.esCentral || false,
      estado: item.estado === 'Activo' ? 1 : 2
    });
    setModalOpen(true);
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`¿Seguro que deseas CERRAR definitivamente la sucursal "${item.nombre}"?\n\nEsta accion no se puede deshacer y la sucursal quedara inactiva.`)) return;
    
    try {
      await sucursalApi.delete(item.id);
      showSuccess(`Sucursal "${item.nombre}" cerrada correctamente`);
      fetchSucursales();
    } catch (e) {
      console.error('Error deleting sucursal:', e);
      const errorMessage = e.response?.data?.message || e.response?.data?.title || 'Error desconocido al cerrar';
      showError(errorMessage);
    }
  };

  const getDepartamentoLabel = (departamento) => {
    if (typeof departamento === 'number') {
      const dep = DEPARTAMENTOS.find(d => d.value === departamento);
      return dep ? dep.label : 'Desconocido';
    }
    if (typeof departamento === 'string') {
      const dep = DEPARTAMENTOS.find(d => d.label === departamento);
      return dep ? dep.label : departamento;
    }
    return 'Desconocido';
  };

  const getEstadoClass = (estado) => {
    if (estado === 'Activo' || estado === 1 || estado === '1') {
      return 'estado-activo';
    }
    return 'estado-inactivo-badge';
  };

  const getEstadoLabel = (estado) => {
    if (estado === 'Activo' || estado === 1 || estado === '1') {
      return 'Activo';
    }
    return 'Cerrado';
  };

  return (
    <div className="sucursales-container">
      <div className="sucursales-header">
        <div>
          <h2>Gestion de Sucursales</h2>
          <p>Administra las tiendas fisicas a nivel nacional</p>
        </div>
        <Button variant="primary" onClick={() => { 
          resetForm();
          setModalOpen(true); 
        }}>
          + Nueva Sucursal
        </Button>
      </div>

      {successMsg && (
        <div className="success-message" style={{ background: '#d4edda', color: '#155724', padding: '12px', borderRadius: '8px', marginBottom: '20px' }}>
          {successMsg}
        </div>
      )}

      {errorMsg && (
        <div className="error-message" style={{ background: '#f8d7da', color: '#721c24', padding: '12px', borderRadius: '8px', marginBottom: '20px' }}>
          {errorMsg}
        </div>
      )}

      {loading ? (
        <div className="loading-state">Cargando sucursales...</div>
      ) : (
        <Table 
          headers={['Sucursal', 'Ubicacion', 'Tipo', 'Contacto', 'Estado', 'Personal', 'Acciones']}
          data={sucursales}
          keyExtractor={(item) => item.id}
          renderRow={(item, idx) => (
            <tr key={item.id || idx}>
              <td><strong>{item.nombre}</strong></td>
              <td>
                <div>{getDepartamentoLabel(item.departamento)}</div>
                <small className="text-muted">{item.direccion}</small>
              </td>
              <td>
                {item.esCentral ? (
                  <span className="sucursal-central-badge">CENTRAL</span>
                ) : (
                  <span className="sucursal-regional-badge">Regional</span>
                )}
              </td>
              <td>
                <div>Telefono: {item.telefono}</div>
              </td>
              <td>
                <span className={`estado-badge ${getEstadoClass(item.estado)}`}>
                  {getEstadoLabel(item.estado)}
                </span>
              </td>
              <td>
                <div className="empleados-list">
                  <strong>{item.cantidadEmpleados || 0} empleados</strong>
                </div>
              </td>
              <td>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <Button size="sm" variant="secondary" onClick={() => handleEdit(item)}>
                    Editar
                  </Button>
                  {item.estado === 'Activo' && (
                    <Button size="sm" variant="danger" onClick={() => handleDelete(item)}>
                      Cerrar
                    </Button>
                  )}
                </div>
              </td>
            </tr>
          )}
        />
      )}

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => {
          setModalOpen(false);
          resetForm();
        }} 
        title={editingId ? "Editar Sucursal" : "Nueva Sucursal"}
        size="md"
        footer={
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
            <Button variant="secondary" onClick={() => {
              setModalOpen(false);
              resetForm();
            }}>
              Cancelar
            </Button>
            <Button variant="primary" onClick={handleSubmit}>
              Guardar Sucursal
            </Button>
          </div>
        }
      >
        <div className="sucursal-form">
          <div className="form-group">
            <label>Nombre de la Sucursal *</label>
            <input 
              type="text" 
              value={formData.nombre} 
              onChange={e => setFormData({...formData, nombre: e.target.value})} 
              placeholder="Ej: Sucursal Quillacollo" 
            />
          </div>
          <div className="form-group">
            <label>Descripcion</label>
            <input 
              type="text" 
              value={formData.descripcion} 
              onChange={e => setFormData({...formData, descripcion: e.target.value})} 
              placeholder="Ej: Tienda principal del eje metropolitano" 
            />
          </div>
          <div className="form-group">
            <label>Departamento *</label>
            <select 
              value={formData.departamento} 
              onChange={e => setFormData({...formData, departamento: parseInt(e.target.value)})}
            >
              {DEPARTAMENTOS.map(dep => (
                <option key={dep.value} value={dep.value}>{dep.label}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Direccion *</label>
            <input 
              type="text" 
              value={formData.direccion} 
              onChange={e => setFormData({...formData, direccion: e.target.value})} 
              placeholder="Ej: Av. Heroinas N° 123, entre calles X y Y" 
            />
          </div>
          <div className="form-group">
            <label>Telefono de Contacto *</label>
            <input 
              type="text" 
              value={formData.telefono} 
              onChange={e => setFormData({...formData, telefono: e.target.value})} 
              placeholder="Ej: 4441111" 
            />
            <small className="form-hint">Este numero se usara para el boton de WhatsApp en el catalogo web</small>
          </div>
          
          {!editingId && (
            <div className="checkbox-group">
              <input 
                type="checkbox" 
                id="esCentral" 
                checked={formData.esCentral} 
                onChange={e => setFormData({...formData, esCentral: e.target.checked})} 
              />
              <label htmlFor="esCentral">Marcar como SUCURSAL CENTRAL (Almacen Matriz)</label>
            </div>
          )}
          
          {formData.esCentral && !editingId && (
            <div className="form-hint" style={{ color: 'var(--accent-red)' }}>
              Advertencia: Solo puede existir una sucursal central en el sistema.
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default Sucursales;