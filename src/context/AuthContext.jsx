import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '../api/authApi';

// Creamos el contexto
const AuthContext = createContext();

// Hook personalizado para usar el contexto de forma fácil
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error("useAuth debe usarse dentro de un AuthProvider");
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [refreshToken, setRefreshToken] = useState(localStorage.getItem('refreshToken'));
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // ========================================================
    // 1. Limpiar sesión (función centralizada)
    // ========================================================
    const clearSession = useCallback(() => {
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        setToken(null);
        setRefreshToken(null);
        setUser(null);
    }, []);

    // ========================================================
    // 2. Al cargar la app, verificamos si hay una sesión guardada
    // ========================================================
    useEffect(() => {
        const initializeAuth = async () => {
            const savedUser = localStorage.getItem('user');
            const savedToken = localStorage.getItem('token');
            const savedRefreshToken = localStorage.getItem('refreshToken');
            
            if (savedUser && savedToken) {
                try {
                    const parsedUser = JSON.parse(savedUser);
                    // Normalizar el objeto user
                    const normalizedUser = {
                        id: parsedUser.id || parsedUser.Id,
                        email: parsedUser.email || parsedUser.Email,
                        nombre: parsedUser.nombre || parsedUser.Nombre,
                        apellido: parsedUser.apellido || parsedUser.Apellido,
                        role: parsedUser.role || parsedUser.Role || parsedUser.rol || parsedUser.Rol,
                        sucursalId: parsedUser.sucursalId || parsedUser.SucursalId
                    };
                    setUser(normalizedUser);
                    setToken(savedToken);
                    setRefreshToken(savedRefreshToken);
                } catch (e) {
                    console.error("Error al parsear user:", e);
                    clearSession();
                }
            }
            setLoading(false);
        };
        
        initializeAuth();
    }, [clearSession]);

    // ========================================================
    // 3. Función de Inicio de Sesión
    // ========================================================
    const login = async (email, password) => {
        setError(null);
        try {
            const response = await authApi.login(email, password);
            
            if (response.success) {
                // Normalizar el usuario
                const normalizedUser = {
                    id: response.user.id,
                    email: response.user.email,
                    nombre: response.user.nombre,
                    apellido: response.user.apellido,
                    role: response.user.role,
                    sucursalId: response.user.sucursalId
                };
                
                setToken(response.accessToken);
                setUser(normalizedUser);
                
                return { 
                    success: true, 
                    role: normalizedUser.role,
                    user: normalizedUser
                };
            }
            
            setError(response.message || 'Error en el inicio de sesión');
            return { success: false, message: response.message };
            
        } catch (error) {
            const errorMsg = error.message || 'Error de conexión con el servidor';
            setError(errorMsg);
            return { success: false, message: errorMsg };
        }
    };

    // ========================================================
    // 4. Función de Registro de Clientes
    // ========================================================
    const register = async (clienteData) => {
        setError(null);
        try {
            const response = await authApi.registerCliente(clienteData);
            if (response.success) {
                return { success: true, message: response.message };
            }
            setError(response.message);
            return { success: false, message: response.message };
        } catch (error) {
            const errorMsg = error.message || 'Error al registrar cliente';
            setError(errorMsg);
            return { success: false, message: errorMsg };
        }
    };

    // ========================================================
    // 5. Función de Cierre de Sesión
    // ========================================================
    const logout = useCallback(async () => {
        // Intentar revocar el refresh token (opcional, no esperar respuesta)
        const currentRefreshToken = localStorage.getItem('refreshToken');
        if (currentRefreshToken) {
            try {
                await authApi.revokeToken(currentRefreshToken);
            } catch (e) {
                console.warn("Error al revocar token:", e);
            }
        }
        
        clearSession();
        window.location.href = '/login';
    }, [clearSession]);

    // ========================================================
    // 6. Función para refrescar el token
    // ========================================================
    const refreshAuthToken = useCallback(async () => {
        const currentRefreshToken = localStorage.getItem('refreshToken');
        if (!currentRefreshToken) {
            clearSession();
            return false;
        }
        
        try {
            const response = await authApi.refreshToken(currentRefreshToken);
            if (response.success && response.accessToken) {
                localStorage.setItem('token', response.accessToken);
                if (response.refreshToken) {
                    localStorage.setItem('refreshToken', response.refreshToken);
                    setRefreshToken(response.refreshToken);
                }
                setToken(response.accessToken);
                return true;
            }
            clearSession();
            return false;
        } catch (error) {
            console.error("Error refreshing token:", error);
            clearSession();
            return false;
        }
    }, [clearSession]);

    // ========================================================
    // 7. Helpers de Roles (Simplificados y memorizados)
    // ========================================================
    const isAdmin = useCallback(() => user?.role === 'Admin', [user]);
    const isSuperior = useCallback(() => user?.role === 'EncargadoSuperior', [user]);
    const isInterno = useCallback(() => user?.role === 'EncargadoInterno', [user]);
    const isVendedor = useCallback(() => user?.role === 'Vendedor', [user]);
    const isCliente = useCallback(() => user?.role === 'Cliente', [user]);
    
    // Verificar si tiene algún rol de empleado (no cliente)
    const isEmployee = useCallback(() => {
        return user && ['Admin', 'EncargadoSuperior', 'EncargadoInterno', 'Vendedor'].includes(user.role);
    }, [user]);

    // ========================================================
    // 8. Valor del contexto (memorizado para evitar re-renders)
    // ========================================================
    const value = {
        user,
        token,
        refreshToken,
        loading,
        error,
        login,
        register,
        logout,
        refreshAuthToken,
        isAdmin,
        isSuperior,
        isInterno,
        isVendedor,
        isCliente,
        isEmployee,
        isAuthenticated: !!user && !!token
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};