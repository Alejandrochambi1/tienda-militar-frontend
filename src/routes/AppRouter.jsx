import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';

// Layouts
import AdminLayout from '../layouts/AdminLayout';
import PublicLayout from '../layouts/PublicLayout';

// Pages - Auth
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';

// Pages - Public
import CatalogoWeb from '../pages/client/CatalogoWeb';

// Pages - Admin
import Empleados from '../pages/admin/Empleados/Empleados';
import Proveedores from '../pages/admin/Proveedores/Proveedores';
import Sucursales from '../pages/admin/Sucursales/Sucursales';
import Auditoria from '../pages/admin/Auditoria/Auditoria';
import Descuentos from '../pages/admin/Descuentos/Descuentos';

// Pages - Superior (Central)
import Categorias from '../pages/superior/Categorias/Categorias';
import Inventario from '../pages/superior/Inventario/Inventario';
import Despachos from '../pages/superior/Despachos/Despachos';

// Pages - Interno (Sucursal Local)
import Ventas from '../pages/interno/Ventas/Ventas';
import MiStock from '../pages/interno/MiStock/MiStock';
import Traspasos from '../pages/interno/Traspasos/Traspasos';
import Pedidos from '../pages/interno/Pedidos/Pedidos';

const AppRouter = () => {
  return (
    <Routes>
      {/* ======================================================== */}
      {/* RUTAS PÚBLICAS */}
      {/* ======================================================== */}
      <Route path="/" element={<PublicLayout><CatalogoWeb /></PublicLayout>} />
      <Route path="/login" element={<PublicLayout><Login /></PublicLayout>} />
      <Route path="/register" element={<PublicLayout><Register /></PublicLayout>} />
      <Route path="/catalogo" element={<PublicLayout><CatalogoWeb /></PublicLayout>} />

      {/* ======================================================== */}
      {/* RUTAS ADMIN (Solo Administradores) */}
      {/* ======================================================== */}
      <Route path="/admin" element={
        <ProtectedRoute allowedRoles={['Admin']}>
          <AdminLayout><Empleados /></AdminLayout>
        </ProtectedRoute>
      } />
      <Route path="/admin/proveedores" element={
        <ProtectedRoute allowedRoles={['Admin']}>
          <AdminLayout><Proveedores /></AdminLayout>
        </ProtectedRoute>
      } />
      <Route path="/admin/empleados" element={
        <ProtectedRoute allowedRoles={['Admin']}>
          <AdminLayout><Empleados /></AdminLayout>
        </ProtectedRoute>
      } />
      <Route path="/admin/sucursales" element={
        <ProtectedRoute allowedRoles={['Admin']}>
          <AdminLayout><Sucursales /></AdminLayout>
        </ProtectedRoute>
      } />
      <Route path="/admin/auditoria" element={
        <ProtectedRoute allowedRoles={['Admin']}>
          <AdminLayout><Auditoria /></AdminLayout>
        </ProtectedRoute>
      } />
      <Route path="/admin/descuentos" element={
        <ProtectedRoute allowedRoles={['Admin']}>
          <AdminLayout><Descuentos /></AdminLayout>
        </ProtectedRoute>
      } />

      {/* ======================================================== */}
      {/* RUTAS ENCARGADO SUPERIOR (Central) */}
      {/* ======================================================== */}
      <Route path="/superior/categorias" element={
        <ProtectedRoute allowedRoles={['Admin', 'EncargadoSuperior']}>
          <AdminLayout><Categorias /></AdminLayout>
        </ProtectedRoute>
      } />
      <Route path="/superior/inventario" element={
        <ProtectedRoute allowedRoles={['Admin', 'EncargadoSuperior']}>
          <AdminLayout><Inventario /></AdminLayout>
        </ProtectedRoute>
      } />
      <Route path="/superior/despachos" element={
        <ProtectedRoute allowedRoles={['Admin', 'EncargadoSuperior']}>
          <AdminLayout><Despachos /></AdminLayout>
        </ProtectedRoute>
      } />

      {/* ======================================================== */}
      {/* RUTAS ENCARGADO INTERNO Y VENDEDOR (Sucursal Local) */}
      {/* ======================================================== */}
      <Route path="/interno/ventas" element={
        <ProtectedRoute allowedRoles={['Admin', 'EncargadoSuperior', 'EncargadoInterno', 'Vendedor']}>
          <AdminLayout><Ventas /></AdminLayout>
        </ProtectedRoute>
      } />
      <Route path="/interno/mistock" element={
        <ProtectedRoute allowedRoles={['Admin', 'EncargadoSuperior', 'EncargadoInterno', 'Vendedor']}>
          <AdminLayout><MiStock /></AdminLayout>
        </ProtectedRoute>
      } />
      <Route path="/interno/traspasos" element={
        <ProtectedRoute allowedRoles={['Admin', 'EncargadoSuperior', 'EncargadoInterno']}>
          <AdminLayout><Traspasos /></AdminLayout>
        </ProtectedRoute>
      } />
      <Route path="/interno/pedidos" element={
        <ProtectedRoute allowedRoles={['Admin', 'EncargadoSuperior', 'EncargadoInterno']}>
          <AdminLayout><Pedidos /></AdminLayout>
        </ProtectedRoute>
      } />

      {/* ======================================================== */}
      {/* FALLBACK - Redirigir a inicio */}
      {/* ======================================================== */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRouter;