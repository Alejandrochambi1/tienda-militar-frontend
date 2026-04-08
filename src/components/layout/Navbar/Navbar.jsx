import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import './Navbar.css';

const Navbar = ({ isPublic = false, onMenuClick, isMobile = false }) => {
  const { user, logout, isAdmin, isSuperior, isInterno, isVendedor, isCliente } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  // Obtener el link del panel según el rol
  const getRolePanelLink = () => {
    if (!user) return '/';
    if (isAdmin()) return '/admin';
    if (isSuperior()) return '/superior/categorias';
    if (isInterno()) return '/interno/ventas';
    if (isVendedor()) return '/interno/ventas';
    return '/';
  };

  // Obtener el texto del botón según el rol
  const getPanelButtonText = () => {
    if (!user) return 'MI PANEL';
    if (isAdmin()) return 'ADMIN';
    if (isSuperior()) return 'CENTRAL';
    if (isInterno()) return 'TIENDA';
    if (isVendedor()) return 'VENTAS';
    return 'MI PANEL';
  };

  // Mostrar Mi Panel para todos los empleados (excluyendo clientes)
  const showMiPanel = () => {
    return user && !isCliente();
  };

  // Obtener el texto del rol para mostrar
  const getRoleText = () => {
    if (!user) return '';
    if (isCliente()) return 'CLIENTE';
    if (isAdmin()) return 'ADMINISTRADOR';
    if (isSuperior()) return 'ENCARGADO SUPERIOR';
    if (isInterno()) return 'ENCARGADO INTERNO';
    if (isVendedor()) return 'VENDEDOR';
    return user.role?.toUpperCase() || '';
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand">
          {!isPublic && onMenuClick && isMobile && (
            <button className="navbar-menu-btn" onClick={onMenuClick}>
              <span className="menu-icon">≡</span>
            </button>
          )}
          <Link to="/" className="brand-link">
            <div className="brand-icon">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="#C3B091" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M2 17L12 22L22 17" stroke="#C3B091" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M2 12L12 17L22 12" stroke="#C3B091" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <span className="brand-text">TIENDA MILITAR</span>
          </Link>
        </div>
        
        <div className={`navbar-menu ${mobileMenuOpen ? 'open' : ''}`}>
          {isPublic && (
            <>
              <Link to="/catalogo" className="nav-link">
                <span className="nav-icon"></span>
                <span>CATALOGO</span>
              </Link>
            </>
          )}
          
          {user ? (
            <div className="nav-user">
              <div className="user-info">
                <span className="user-name">{user.nombre} {user.apellido}</span>
                <span className="user-role-badge">{getRoleText()}</span>
              </div>
              
              {/* Mostrar Mi Panel para todos los empleados */}
              {showMiPanel() && (
                <Link to={getRolePanelLink()} className="nav-link dashboard-link">
                  <span className="nav-icon"></span>
                  <span>{getPanelButtonText()}</span>
                </Link>
              )}

              <button className="logout-btn" onClick={handleLogout}>
                <span className="nav-icon"></span>
                <span>SALIR</span>
              </button>
            </div>
          ) : (
            isPublic && (
              <Link to="/login" className="nav-link login-link">
                <span className="nav-icon"></span>
                <span>INGRESAR</span>
              </Link>
            )
          )}
        </div>

        {isPublic && (
          <button className="navbar-hamburger" onClick={toggleMobileMenu}>
            <span className="menu-icon">≡</span>
          </button>
        )}
      </div>
    </nav>
  );
};

export default Navbar;