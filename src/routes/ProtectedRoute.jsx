import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading, isAuthenticated } = useAuth();

  // Mostrar loading mientras se verifica la autenticación
  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        backgroundColor: 'var(--white-smoke)'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ 
            width: '50px', 
            height: '50px', 
            border: '4px solid var(--primary-olive)',
            borderTopColor: 'transparent',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 20px'
          }} />
          <p>Cargando...</p>
          <style>{`
            @keyframes spin {
              to { transform: rotate(360deg); }
            }
          `}</style>
        </div>
      </div>
    );
  }

  // Si no está autenticado, redirigir al login
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  // Si se requiere un rol específico y el usuario no lo tiene
  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    // Redirigir según el rol que tiene
    if (user.role === 'Admin') {
      return <Navigate to="/admin" replace />;
    }
    if (user.role === 'EncargadoSuperior') {
      return <Navigate to="/superior/categorias" replace />;
    }
    if (user.role === 'EncargadoInterno' || user.role === 'Vendedor') {
      return <Navigate to="/interno/ventas" replace />;
    }
    // Si es cliente u otro, ir a inicio
    return <Navigate to="/" replace />;
  }

  // Si todo está bien, mostrar el contenido protegido
  return children;
};

export default ProtectedRoute;