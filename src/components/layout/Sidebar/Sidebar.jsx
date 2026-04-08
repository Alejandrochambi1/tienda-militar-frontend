import React, { useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import './Sidebar.css';

const Sidebar = ({ isOpen = true, onClose, isMobile = false }) => {
  const { user, isAdmin, isSuperior, isInterno, isVendedor } = useAuth();
  const location = useLocation();

  useEffect(() => {
    if (isMobile && onClose) {
      onClose();
    }
  }, [location.pathname, isMobile, onClose]);

  if (!user) return null;

  const sidebarClass = `sidebar ${isOpen ? 'open' : 'closed'} ${isMobile ? 'mobile' : ''}`;

  const menuItems = {
    admin: [
      { path: '/admin/proveedores', icon: '', label: 'Proveedores' },
      { path: '/admin/empleados', icon: '', label: 'Empleados' },
      { path: '/admin/sucursales', icon: '', label: 'Sucursales' },
      { path: '/admin/auditoria', icon: '', label: 'Auditoria' },
      { path: '/admin/descuentos', icon: '', label: 'Descuentos' }
    ],
    central: [
      { path: '/superior/categorias', icon: '', label: 'Categorias' },
      { path: '/superior/inventario', icon: '', label: 'Inventario' },
      { path: '/superior/despachos', icon: '', label: 'Despachos' }
    ],
    local: [
      { path: '/interno/ventas', icon: '', label: 'Ventas' },
      { path: '/interno/mistock', icon: '', label: 'Mi Stock' },
      { path: '/interno/traspasos', icon: '', label: 'Traspasos' },
      { path: '/interno/pedidos', icon: '', label: 'Pedidos' }
    ]
  };

  return (
    <aside className={sidebarClass}>
      {isMobile && isOpen && (
        <div className="sidebar-overlay" onClick={onClose} />
      )}
      
      <div className="sidebar-content">
        <div className="sidebar-user">
          <div className="sidebar-avatar">
            {user.nombre?.charAt(0)}{user.apellido?.charAt(0)}
          </div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">{user.nombre} {user.apellido}</div>
            <div className="sidebar-user-role">{user.role}</div>
          </div>
        </div>

        <div className="sidebar-divider" />

        {isAdmin() && (
          <>
            <div className="sidebar-title">ADMINISTRACION</div>
            <ul className="sidebar-menu">
              {menuItems.admin.map((item) => (
                <li key={item.path} className="sidebar-item">
                  <NavLink to={item.path} className="sidebar-link">
                    <span className="sidebar-icon">{item.icon}</span>
                    <span className="sidebar-text">{item.label}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </>
        )}

        {(isAdmin() || isSuperior()) && (
          <>
            <div className="sidebar-title">GESTION CENTRAL</div>
            <ul className="sidebar-menu">
              {menuItems.central.map((item) => (
                <li key={item.path} className="sidebar-item">
                  <NavLink to={item.path} className="sidebar-link">
                    <span className="sidebar-icon">{item.icon}</span>
                    <span className="sidebar-text">{item.label}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </>
        )}

        {(isAdmin() || isSuperior() || isInterno() || isVendedor()) && (
          <>
            <div className="sidebar-title">SUCURSAL LOCAL</div>
            <ul className="sidebar-menu">
              {menuItems.local.map((item) => {
                if (item.label === 'Traspasos' || item.label === 'Pedidos') {
                  if (isVendedor()) return null;
                }
                return (
                  <li key={item.path} className="sidebar-item">
                    <NavLink to={item.path} className="sidebar-link">
                      <span className="sidebar-icon">{item.icon}</span>
                      <span className="sidebar-text">{item.label}</span>
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;