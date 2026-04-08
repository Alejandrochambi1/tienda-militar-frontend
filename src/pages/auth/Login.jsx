import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/ui/Button/Button';
import './AuthPages.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const result = await login(email, password);
    setLoading(false);

    if (result.success) {
      if (result.role === 'Admin' || result.role === 'EncargadoSuperior') {
        navigate('/admin', { replace: true });
      } else if (result.role === 'Cliente') {
        navigate('/catalogo', { replace: true });
      } else {
        navigate('/interno/ventas', { replace: true });
      }
    } else {
      setError(result.message || 'Error de conexion. Verifique sus credenciales.');
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-icon">
            <span className="icon-shield">S</span>
          </div>
          <h1>Bienvenido</h1>
          <p>Acceda a su cuenta de Tienda Militar</p>
        </div>

        {error && (
          <div className="auth-error">
            <span className="error-icon">!</span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="auth-form">
          <div className="input-group">
            <span className="input-icon">@</span>
            <input
              type="email"
              placeholder="Correo electronico"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <span className="input-icon">*</span>
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Contrasena"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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

          <Button type="submit" variant="primary" disabled={loading} fullWidth>
            {loading ? 'Ingresando...' : 'Iniciar Sesion'}
          </Button>
        </form>

        <div className="auth-footer">
          <Link to="/register" className="auth-link">¿No tiene cuenta? Registrese</Link>
          <Link to="/forgot-password" className="auth-link forgot">¿Olvido su contrasena?</Link>
        </div>
      </div>
    </div>
  );
};

export default Login;