import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/ui/Button/Button';
import './AuthPages.css';

const Register = () => {
  const [formData, setFormData] = useState({
    nombre: '',
    apellido: '',
    email: '',
    password: '',
    confirmPassword: '',
    departamento: 'Cochabamba'
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError(null);
    
    if (formData.password !== formData.confirmPassword) {
      setError('Las contrasenas no coinciden');
      return;
    }
    
    if (formData.password.length < 6) {
      setError('La contrasena debe tener al menos 6 caracteres');
      return;
    }

    setLoading(true);

    try {
      const payload = {
        Email: formData.email,
        Password: formData.password,
        Nombre: formData.nombre,
        Apellido: formData.apellido,
        Departamento: formData.departamento
      };
      
      const result = await register(payload);
      if (result.success) {
        setSuccess(true);
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      } else {
        setError(result.message || 'Error al registrar usuario');
      }
    } catch (err) {
      setError(err.message || 'Error al registrar. Intente de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="auth-container">
        <div className="auth-card success-card">
          <div className="success-icon">✓</div>
          <h2>Registro Exitoso</h2>
          <p>Su cuenta ha sido creada correctamente.</p>
          <p className="success-note">Sera redirigido al inicio de sesion...</p>
          <Link to="/login" className="auth-link">Ir a Iniciar Sesion</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <div className="auth-card register-card">
        <div className="auth-header">
          <div className="auth-icon">
            <span className="icon-shield">S</span>
          </div>
          <h1>Crear Cuenta</h1>
          <p>Registrese para acceder a ofertas exclusivas</p>
        </div>

        {error && (
          <div className="auth-error">
            <span className="error-icon">!</span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleRegister} className="auth-form">
          <div className="form-row">
            <div className="input-group">
              <span className="input-icon">N</span>
              <input
                type="text"
                name="nombre"
                placeholder="Nombre"
                value={formData.nombre}
                onChange={handleChange}
                required
              />
            </div>
            <div className="input-group">
              <span className="input-icon">A</span>
              <input
                type="text"
                name="apellido"
                placeholder="Apellido"
                value={formData.apellido}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="input-group">
            <span className="input-icon">@</span>
            <input
              type="email"
              name="email"
              placeholder="Correo electronico"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="input-group">
            <span className="input-icon">L</span>
            <select
              name="departamento"
              value={formData.departamento}
              onChange={handleChange}
              required
            >
              <option value="Cochabamba">Cochabamba</option>
              <option value="SantaCruz">Santa Cruz</option>
              <option value="Tarija">Tarija</option>
              <option value="LaPaz">La Paz</option>
              <option value="Potosi">Potosi</option>
              <option value="Oruro">Oruro</option>
              <option value="Beni">Beni</option>
              <option value="Pando">Pando</option>
              <option value="Chuquisaca">Chuquisaca</option>
            </select>
          </div>

          <div className="input-group">
            <span className="input-icon">*</span>
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Contrasena"
              value={formData.password}
              onChange={handleChange}
              required
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? 'H' : 'S'}
            </button>
          </div>

          <div className="input-group">
            <span className="input-icon">*</span>
            <input
              type={showConfirmPassword ? "text" : "password"}
              name="confirmPassword"
              placeholder="Confirmar contrasena"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              {showConfirmPassword ? 'H' : 'S'}
            </button>
          </div>

          <Button type="submit" variant="primary" disabled={loading} fullWidth>
            {loading ? 'Registrando...' : 'Registrarse'}
          </Button>
        </form>

        <div className="auth-footer">
          <Link to="/login" className="auth-link">¿Ya tiene cuenta? Inicie sesion</Link>
        </div>
      </div>
    </div>
  );
};

export default Register;