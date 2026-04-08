import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import './Footer.css';

const Footer = () => {
  const { user, isAuthenticated, isAdmin, isSuperior, isInterno, isVendedor, isCliente } = useAuth();
  const location = useLocation();

  const hideFooter = location.pathname === '/login' || location.pathname === '/register';
  if (hideFooter) return null;

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-grid">
          {/* Logo y descripcion */}
          <div className="footer-col">
            <div className="footer-logo">
              <span className="footer-logo-icon">⚔</span>
              <span className="footer-logo-text">Tienda Militar</span>
            </div>
            <p className="footer-description">
              Equipamiento tactico y militar de alta calidad.<br />
              Distribucion oficial a nivel nacional.
            </p>
            <div className="footer-social">
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="social-link">Fb</a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="social-link">Ig</a>
              <a href="https://wa.me/59170000000" target="_blank" rel="noopener noreferrer" className="social-link">Wa</a>
            </div>
          </div>

          {/* Enlaces rapidos */}
          <div className="footer-col">
            <h4 className="footer-title">Enlaces</h4>
            <ul className="footer-links">
              <li><Link to="/" className="footer-link">Inicio</Link></li>
              <li><Link to="/catalogo" className="footer-link">Catalogo</Link></li>
            </ul>
          </div>

          {/* Acceso segun rol */}
          {(!isAuthenticated || isCliente()) && (
            <div className="footer-col">
              <h4 className="footer-title">Acceso</h4>
              <ul className="footer-links">
                {!isAuthenticated ? (
                  <>
                    <li><Link to="/login" className="footer-link">Iniciar Sesion</Link></li>
                    <li><Link to="/register" className="footer-link">Registrarse</Link></li>
                  </>
                ) : (
                  <li><Link to="/perfil" className="footer-link">Mi Perfil</Link></li>
                )}
              </ul>
            </div>
          )}

          {isAuthenticated && (isAdmin() || isSuperior() || isInterno() || isVendedor()) && (
            <div className="footer-col">
              <h4 className="footer-title">Panel</h4>
              <ul className="footer-links">
                <li>
                  <Link 
                    to={isAdmin() ? '/admin' : isSuperior() ? '/superior/categorias' : '/interno/ventas'} 
                    className="footer-link"
                  >
                    Mi Panel
                  </Link>
                </li>
                {isAdmin() && (
                  <li><Link to="/admin/auditoria" className="footer-link">Auditoria</Link></li>
                )}
              </ul>
            </div>
          )}

          {/* Contacto */}
          <div className="footer-col">
            <h4 className="footer-title">Contacto</h4>
            <ul className="footer-contact">
              <li>Av. Heroinas 123, Cochabamba</li>
              <li>Tel: (4) 444-1111</li>
              <li>Email: ventas@tiendamilitar.com</li>
              <li>Horario: Lun-Vie 9:00 a 19:00</li>
            </ul>
          </div>
        </div>

        {/* Sucursales y envios */}
        <div className="footer-sucursales">
          <div className="sucursales-grid">
            <span className="sucursal-badge">Cochabamba (Central)</span>
            <span className="sucursal-badge">Cochabamba (Quillacollo)</span>
            <span className="sucursal-badge">Santa Cruz (Plan 3000)</span>
            <span className="sucursal-badge">Tarija (Centro)</span>
            <span className="sucursal-badge envio">Envios a Nivel Nacional</span>
          </div>
        </div>

        {/* Copyright */}
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Tienda Militar - Grupo 4. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;