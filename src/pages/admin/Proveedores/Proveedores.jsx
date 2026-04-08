import React, { useState, useEffect } from 'react';
import Table from '../../../components/ui/Table/Table';
import Button from '../../../components/ui/Button/Button';
import Modal from '../../../components/ui/Modal/Modal';
import { proveedorApi } from '../../../api/proveedorApi';
import './Proveedores.css';

const Proveedores = () => {
  const [proveedores, setProveedores] = useState([]);
  const [isModalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [successMsg, setSuccessMsg] = useState('');
  
  const [formData, setFormData] = useState({
    nombreCompleto: '',
    descripcion: '',
    telefono: '',
    email: ''
  });
  const [editingId, setEditingId] = useState(null);

  const fetchProveedores = async () => {
    try {
      setLoading(true);
      const data = await proveedorApi.getAll();
      setProveedores(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProveedores();
  }, []);

  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const handleSubmit = async () => {
    if (!formData.nombreCompleto || !formData.email) {
      alert(' Nombre y Email son campos obligatorios');
      return;
    }
    
    try {
      if (editingId) {
        await proveedorApi.update(editingId, formData);
        showSuccess(' Proveedor actualizado correctamente');
      } else {
        await proveedorApi.create(formData);
        showSuccess(' Proveedor creado correctamente');
      }
      setModalOpen(false);
      fetchProveedores();
      setFormData({ nombreCompleto: '', descripcion: '', telefono: '', email: '' });
      setEditingId(null);
    } catch (e) {
      alert(' Error guardando proveedor: ' + (e.response?.data?.message || 'Error desconocido'));
    }
  };

  const handleEdit = (p) => {
    setEditingId(p.id);
    setFormData({
      nombreCompleto: p.nombreCompleto,
      descripcion: p.descripcion,
      telefono: p.telefono,
      email: p.email
    });
    setModalOpen(true);
  };
  
  const handleToggleEstado = async (p) => {
    const action = p.activo ? 'desactivar' : 'reactivar';
    if (!window.confirm(`¿Estás seguro de ${action} este proveedor?`)) return;
    
    try {
      if (p.activo) {
        await proveedorApi.delete(p.id);
        showSuccess(` Proveedor ${p.nombreCompleto} desactivado`);
      } else {
        await proveedorApi.reactivate(p.id);
        showSuccess(` Proveedor ${p.nombreCompleto} reactivado`);
      }
      fetchProveedores();
    } catch (e) {
      alert(' Error actualizando estado del proveedor');
    }
  };

  return (
    <div className="proveedores-container">
      <div className="proveedores-header">
        <div>
          <h2> Gestión de Proveedores</h2>
          <p>Registra y administra los proveedores de la empresa</p>
        </div>
        <Button variant="primary" onClick={() => { 
          setEditingId(null); 
          setFormData({ nombreCompleto: '', descripcion: '', telefono: '', email: '' }); 
          setModalOpen(true); 
        }} icon="➕">
          Agregar Proveedor
        </Button>
      </div>

      {successMsg && (
        <div className="success-message" style={{ background: '#d4edda', color: '#155724', padding: '12px', borderRadius: '8px', marginBottom: '20px' }}>
          {successMsg}
        </div>
      )}

      {loading ? (
        <div className="loading-state">Cargando proveedores...</div>
      ) : (
        <Table 
          headers={['Proveedor', 'Descripción', 'Contacto', 'Estado', 'Acciones']}
          data={proveedores}
          keyExtractor={(item) => item.id}
          renderRow={(item, idx) => (
            <tr key={idx}>
              <td><strong>{item.nombreCompleto}</strong></td>
              <td>{item.descripcion || '—'}</td>
              <td>
                <div className="contacto-info">
                  <div> <span className="email">{item.email}</span></div>
                  <div> {item.telefono || 'No registrado'}</div>
                </div>
              </td>
              <td>
                <span className={item.activo ? 'estado-activo-badge' : 'estado-inactivo-badge'}>
                  {item.activo ? 'Activo' : 'Inactivo'}
                </span>
              </td>
              <td>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <Button size="sm" variant="secondary" onClick={() => handleEdit(item)}>
                     Editar
                  </Button>
                  <Button 
                    size="sm" 
                    variant={item.activo ? 'danger' : 'success'} 
                    onClick={() => handleToggleEstado(item)}
                  >
                    {item.activo ? ' Desactivar' : ' Reactivar'}
                  </Button>
                </div>
              </td>
            </tr>
          )}
        />
      )}

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setModalOpen(false)} 
        title={editingId ? "✏️ Editar Proveedor" : "➕ Nuevo Proveedor"}
        size="md"
        footer={
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancelar</Button>
            <Button variant="primary" onClick={handleSubmit}>Guardar Proveedor</Button>
          </div>
        }
      >
        <div className="proveedor-form">
          <div className="form-group">
            <label>Nombre / Razón Social *</label>
            <input 
              type="text" 
              value={formData.nombreCompleto} 
              onChange={(e) => setFormData({...formData, nombreCompleto: e.target.value})} 
              placeholder="Ej: Importaciones Militares S.R.L." 
            />
          </div>
          <div className="form-group">
            <label>Descripción / Rubro</label>
            <textarea 
              value={formData.descripcion} 
              onChange={(e) => setFormData({...formData, descripcion: e.target.value})} 
              placeholder="Ej: Uniformes tácticos, botas militares, equipamiento"
              rows="3"
            />
          </div>
          <div className="form-group">
            <label>Teléfono / Celular</label>
            <input 
              type="tel" 
              value={formData.telefono} 
              onChange={(e) => setFormData({...formData, telefono: e.target.value})} 
              placeholder="Ej: 70012345" 
            />
          </div>
          <div className="form-group">
            <label>Correo Electrónico *</label>
            <input 
              type="email" 
              value={formData.email} 
              onChange={(e) => setFormData({...formData, email: e.target.value})} 
              placeholder="Ej: ventas@importadora.com" 
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Proveedores;