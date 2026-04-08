import React, { useState, useEffect } from 'react';
import Table from '../../../components/ui/Table/Table';
import Button from '../../../components/ui/Button/Button';
import Modal from '../../../components/ui/Modal/Modal';
import { empleadoApi } from '../../../api/empleadoApi';
import { sucursalApi } from '../../../api/sucursalApi';
import { useAuth } from '../../../context/AuthContext';
import './Empleados.css';

// Mapeo de roles a valores numericos (enum del backend)
const ROLE_OPTIONS = [
  { value: 4, label: 'Vendedor', text: 'Vendedor', icon: '', color: '#2196F3' },
  { value: 3, label: 'EncargadoInterno', text: 'Encargado Interno', icon: '', color: '#FF9800' },
  { value: 2, label: 'EncargadoSuperior', text: 'Encargado Superior', icon: '', color: '#9C27B0' },
  { value: 1, label: 'Admin', text: 'Administrador', icon: '', color: '#F44336' }
];

// Mapeo de departamentos a valores numericos (enum del backend)
const DEPARTAMENTO_OPTIONS = [
  { value: 1, label: 'Cochabamba', text: 'Cochabamba' },
  { value: 2, label: 'SantaCruz', text: 'Santa Cruz' },
  { value: 3, label: 'Tarija', text: 'Tarija' },
  { value: 4, label: 'Potosi', text: 'Potosi' },
  { value: 5, label: 'Beni', text: 'Beni' },
  { value: 6, label: 'Pando', text: 'Pando' },
  { value: 7, label: 'Chuquisaca', text: 'Chuquisaca' },
  { value: 8, label: 'LaPaz', text: 'La Paz' },
  { value: 9, label: 'Oruro', text: 'Oruro' }
];

// Mapeo de estados a valores numericos (enum del backend)
const ESTADO_OPTIONS = [
  { value: 1, label: 'Activo', text: 'Activo', icon: '', color: '#4CAF50' },
  { value: 2, label: 'Vacaciones', text: 'Vacaciones', icon: '', color: '#3F51B5' },
  { value: 3, label: 'Descanso', text: 'Descanso', icon: '', color: '#009688' },
  { value: 4, label: 'Despedido', text: 'Despedido', icon: '', color: '#F44336' }
];

const DIA_SEMANA = [
  { value: '0', label: 'Lunes' },
  { value: '1', label: 'Martes' },
  { value: '2', label: 'Miercoles' },
  { value: '3', label: 'Jueves' },
  { value: '4', label: 'Viernes' },
  { value: '5', label: 'Sabado' },
  { value: '6', label: 'Domingo' }
];

const emptyForm = {
  nombre: '',
  apellido: '',
  edad: 18,
  telefono: '',
  direccion: '',
  departamento: 1,
  rol: 4,
  sucursalId: '',
  password: '',
  estado: 1,
  fechaVacacionesInicio: '',
  fechaVacacionesFin: '',
  diaDescansoSemanal: ''
};

const Empleados = () => {
  const { user } = useAuth();
  const [empleados, setEmpleados] = useState([]);
  const [sucursales, setSucursales] = useState([]);
  const [isModalOpen, setModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentEmpleado, setCurrentEmpleado] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      const [empData, sucData] = await Promise.all([
        empleadoApi.getTodos(), 
        sucursalApi.getTodas()
      ]);
      setEmpleados(empData || []);
      setSucursales(sucData || []);
      if (!formData.sucursalId && sucData?.length > 0) {
        setFormData(prev => ({ ...prev, sucursalId: sucData[0].id }));
      }
    } catch (error) {
      console.error('Error cargando empleados:', error);
      setErrorMsg('Error al cargar los datos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const showError = (msg) => {
    setErrorMsg(msg);
    setTimeout(() => setErrorMsg(''), 3000);
  };

  const openCreateModal = () => {
    setIsEditMode(false);
    setCurrentEmpleado(null);
    setFormData({
      ...emptyForm,
      sucursalId: sucursales.length > 0 ? sucursales[0].id : ''
    });
    setModalOpen(true);
  };

  const openEditModal = (empleado) => {
    setIsEditMode(true);
    setCurrentEmpleado(empleado);
    
    const rolValue = getRolValue(empleado.rol || empleado.Rol);
    const deptoValue = getDepartamentoValue(empleado.departamento || empleado.Departamento);
    const estadoValue = getEstadoValue(empleado.estado || empleado.Estado);
    
    setFormData({
      nombre: empleado.nombre || empleado.Nombre || '',
      apellido: empleado.apellido || empleado.Apellido || '',
      edad: empleado.edad || empleado.Edad || 18,
      telefono: empleado.telefono || empleado.Telefono || '',
      direccion: empleado.direccion || empleado.Direccion || '',
      departamento: deptoValue,
      rol: rolValue,
      sucursalId: empleado.sucursalId || empleado.SucursalId || (sucursales[0]?.id ?? ''),
      password: '',
      estado: estadoValue,
      fechaVacacionesInicio: empleado.fechaVacacionesInicio ? empleado.fechaVacacionesInicio.split('T')[0] : '',
      fechaVacacionesFin: empleado.fechaVacacionesFin ? empleado.fechaVacacionesFin.split('T')[0] : '',
      diaDescansoSemanal: empleado.diaDescansoSemanal != null ? String(empleado.diaDescansoSemanal) : ''
    });
    setModalOpen(true);
  };

  const getRolValue = (rolText) => {
    const found = ROLE_OPTIONS.find(r => r.label === rolText || r.text === rolText);
    return found ? found.value : 4;
  };

  const getDepartamentoValue = (deptoText) => {
    const found = DEPARTAMENTO_OPTIONS.find(d => d.label === deptoText || d.text === deptoText);
    return found ? found.value : 1;
  };

  const getEstadoValue = (estadoText) => {
    const found = ESTADO_OPTIONS.find(e => e.label === estadoText || e.text === estadoText);
    return found ? found.value : 1;
  };

  const getRolText = (rolValue) => {
    const found = ROLE_OPTIONS.find(r => r.value === rolValue);
    return found ? found.text : 'Vendedor';
  };

  const getRolIcon = (rolValue) => {
    const found = ROLE_OPTIONS.find(r => r.value === rolValue);
    return found ? found.icon : '';
  };

  const getRolColor = (rolValue) => {
    const found = ROLE_OPTIONS.find(r => r.value === rolValue);
    return found ? found.color : '#666';
  };

  const getDepartamentoText = (deptoValue) => {
    const found = DEPARTAMENTO_OPTIONS.find(d => d.value === deptoValue);
    return found ? found.text : 'Cochabamba';
  };

  const getEstadoText = (estadoValue) => {
    const found = ESTADO_OPTIONS.find(e => e.value === estadoValue);
    return found ? found.text : 'Activo';
  };

  const getEstadoIcon = (estadoValue) => {
    const found = ESTADO_OPTIONS.find(e => e.value === estadoValue);
    return found ? found.icon : '';
  };

  const getEstadoColor = (estadoValue) => {
    const found = ESTADO_OPTIONS.find(e => e.value === estadoValue);
    return found ? found.color : '#666';
  };

  const resetForm = () => {
    setFormData(emptyForm);
    setCurrentEmpleado(null);
    setIsEditMode(false);
    setErrorMsg('');
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'edad' || name === 'diaDescansoSemanal' ? Number(value) : value
    }));
  };

  const handleSave = async () => {
    if (!formData.nombre || !formData.apellido) {
      showError('Nombre y Apellido son obligatorios');
      return;
    }
    
    if (!formData.sucursalId) {
      showError('Debe seleccionar una sucursal');
      return;
    }

    try {
      const payload = {
        nombre: formData.nombre,
        apellido: formData.apellido,
        edad: Number(formData.edad),
        telefono: formData.telefono || '',
        direccion: formData.direccion || '',
        rol: Number(formData.rol),
        departamento: Number(formData.departamento),
        sucursalId: formData.sucursalId,
        password: formData.password || undefined
      };

      console.log('Enviando payload:', payload);

      if (isEditMode && currentEmpleado) {
        const updatePayload = {
          nombre: formData.nombre,
          apellido: formData.apellido,
          edad: Number(formData.edad),
          telefono: formData.telefono || '',
          direccion: formData.direccion || '',
          estado: Number(formData.estado),
          fechaVacacionesInicio: formData.fechaVacacionesInicio || null,
          fechaVacacionesFin: formData.fechaVacacionesFin || null,
          diaDescansoSemanal: formData.diaDescansoSemanal !== '' ? Number(formData.diaDescansoSemanal) : null
        };
        await empleadoApi.update(currentEmpleado.id, updatePayload);
        showSuccess('Empleado actualizado correctamente');
      } else {
        const response = await empleadoApi.create(payload);
        if (response.credenciales) {
          showSuccess(`Empleado creado con exito.\nCorreo: ${response.credenciales.email}\nContraseña: ${response.credenciales.password}`);
        } else {
          showSuccess('Empleado creado con exito');
        }
      }

      setModalOpen(false);
      resetForm();
      fetchData();
    } catch (error) {
      console.error('Error saving empleado:', error);
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.title || 
                          error.message || 
                          'Error desconocido al guardar';
      showError(errorMessage);
    }
  };

  const handleDelete = async (empleado) => {
    if (!window.confirm(`Dar de baja a ${empleado.nombre || empleado.Nombre}?\n\nEsta accion revocara su acceso al sistema.`)) return;
    try {
      await empleadoApi.delete(empleado.id || empleado.Id);
      showSuccess('Empleado dado de baja correctamente');
      fetchData();
    } catch (error) {
      console.error('Error deleting empleado:', error);
      showError(error.response?.data?.message || 'Error al dar baja al empleado');
    }
  };

  const getRolDescription = (rolValue) => {
    const found = ROLE_OPTIONS.find(r => r.value === rolValue);
    return found ? found.description : '';
  };

  return (
    <div className="empleados-container">
      <div className="empleados-header">
        <div>
          <h2>Gestion de Empleados</h2>
          <p>Registra, edita y administra al equipo de cada sucursal</p>
        </div>
        {(user?.role === 'Admin' || user?.role === 'EncargadoSuperior') && (
          <Button variant="primary" onClick={openCreateModal}>
            + Nuevo Empleado
          </Button>
        )}
      </div>

      {successMsg && (
        <div className="success-message">
          <span className="success-icon">✓</span>
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="error-message">
          <span className="error-icon">!</span>
          <span>{errorMsg}</span>
        </div>
      )}

      <Table
        headers={['Empleado', 'Departamento', 'Sucursal', 'Rol', 'Contacto', 'Estado', 'Acciones']}
        data={empleados}
        loading={loading}
        keyExtractor={(item) => item.id || item.Id}
        renderRow={(item, idx) => {
          const email = item.email || item.correo || item.Email || '';
          const telefono = item.telefono || item.Telefono || '';
          const departamento = getDepartamentoText(item.departamento || item.Departamento);
          const sucursal = item.sucursal?.nombre || item.sucursal?.Nombre || item.sucursal || 'N/A';
          const estado = item.estado || item.Estado || 1;
          const estadoNum = typeof estado === 'string' ? getEstadoValue(estado) : estado;
          const rol = item.rol || item.Rol || 4;
          const rolNum = typeof rol === 'string' ? getRolValue(rol) : rol;
          const nombreCompleto = `${item.nombre || item.Nombre || ''} ${item.apellido || item.Apellido || ''}`;
          
          return (
            <tr key={idx}>
              <td className="empleado-nombre-cell">
                <div className="empleado-info">
                  <strong>{nombreCompleto}</strong>
                </div>
              </td>
              <td>{departamento}</td>
              <td>{sucursal}</td>
              <td>
                <span 
                  className="rol-badge" 
                  style={{ backgroundColor: getRolColor(rolNum) }}
                >
                  <span className="rol-icon">{getRolIcon(rolNum)}</span>
                  <span className="rol-text">{getRolText(rolNum)}</span>
                </span>
                <div className="rol-description">{getRolDescription(rolNum)}</div>
              </td>
              <td>
                {telefono && <div className="contacto-item"> {telefono}</div>}
                <div className="contacto-item"> {email}</div>
              </td>
              <td>
                <span 
                  className="estado-badge" 
                  style={{ backgroundColor: getEstadoColor(estadoNum) }}
                >
                  <span className="estado-icon">{getEstadoIcon(estadoNum)}</span>
                  <span className="estado-text">{getEstadoText(estadoNum)}</span>
                </span>
              </td>
              <td className="empleado-acciones">
                <Button size="sm" variant="secondary" onClick={() => openEditModal(item)}>
                   Editar
                </Button>
                <Button size="sm" variant="danger" onClick={() => handleDelete(item)}>
                   Dar Baja
                </Button>
              </td>
            </tr>
          );
        }}
      />

      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setModalOpen(false);
          resetForm();
        }}
        title={isEditMode ? ' Editar Empleado' : ' Nuevo Empleado'}
        size="lg"
        footer={
          <div className="modal-footer-buttons">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancelar</Button>
            <Button variant="primary" onClick={handleSave}>
              {isEditMode ? 'Actualizar Empleado' : 'Guardar Empleado'}
            </Button>
          </div>
        }
      >
        <div className="empleado-form">
          <div className="form-section">
            <h4>Informacion Personal</h4>
            <div className="form-row">
              <div className="form-group">
                <label>Nombre(s) *</label>
                <input name="nombre" value={formData.nombre} onChange={handleChange} placeholder="Ej: Juan Pablo" />
              </div>
              <div className="form-group">
                <label>Apellido(s) *</label>
                <input name="apellido" value={formData.apellido} onChange={handleChange} placeholder="Ej: Perez Mamani" />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Edad</label>
                <input type="number" name="edad" value={formData.edad} onChange={handleChange} min="18" max="70" />
              </div>
              <div className="form-group">
                <label>Telefono</label>
                <input name="telefono" value={formData.telefono} onChange={handleChange} placeholder="Ej: 70012345" />
              </div>
              <div className="form-group">
                <label>Direccion</label>
                <input name="direccion" value={formData.direccion} onChange={handleChange} placeholder="Ej: Av. Heroinas 123" />
              </div>
            </div>
          </div>

          <div className="form-section">
            <h4>Asignacion Laboral</h4>
            <div className="form-row">
              <div className="form-group">
                <label>Departamento *</label>
                <select name="departamento" value={formData.departamento} onChange={handleChange}>
                  {DEPARTAMENTO_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.text}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Rol *</label>
                <select name="rol" value={formData.rol} onChange={handleChange}>
                  {ROLE_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>
                      {opt.icon} {opt.text} - {opt.description}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Sucursal *</label>
                <select name="sucursalId" value={formData.sucursalId} onChange={handleChange}>
                  {sucursales.map(s => (
                    <option key={s.id} value={s.id}>{s.departamento || s.Departamento} - {s.nombre || s.Nombre}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {!isEditMode && (
            <div className="form-section">
              <h4>Credenciales de Acceso</h4>
              <div className="form-row">
                <div className="form-group">
                  <label>Contraseña (Opcional)</label>
                  <input type="password" name="password" value={formData.password} onChange={handleChange} placeholder="Dejar vacio para generar automatica" />
                  <small className="form-hint">Si no se ingresa, el sistema generara una contrasena segura</small>
                </div>
              </div>
            </div>
          )}

          {isEditMode && (
            <>
              <div className="form-section">
                <h4>Estado Laboral</h4>
                <div className="form-row">
                  <div className="form-group">
                    <label>Estado</label>
                    <select name="estado" value={formData.estado} onChange={handleChange}>
                      {ESTADO_OPTIONS.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.icon} {opt.text}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Dia de Descanso</label>
                    <select name="diaDescansoSemanal" value={formData.diaDescansoSemanal} onChange={handleChange}>
                      <option value="">No asignado</option>
                      {DIA_SEMANA.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h4>Periodo de Vacaciones</h4>
                <div className="form-row">
                  <div className="form-group">
                    <label>Inicio Vacaciones</label>
                    <input type="date" name="fechaVacacionesInicio" value={formData.fechaVacacionesInicio} onChange={handleChange} />
                  </div>
                  <div className="form-group">
                    <label>Fin Vacaciones</label>
                    <input type="date" name="fechaVacacionesFin" value={formData.fechaVacacionesFin} onChange={handleChange} />
                  </div>
                </div>
              </div>
            </>
          )}

          <div className="form-info-box">
            <div className="info-icon"></div>
            <div className="info-content">
              <strong>Generacion de correo:</strong>
              <p>El sistema generara automaticamente un correo con el formato: <code>military.nombre.apellido.departamento@gmail.com</code></p>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Empleados;