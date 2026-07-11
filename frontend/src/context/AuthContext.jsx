import { createContext, useContext, useCallback, useEffect, useState } from 'react';
import * as api from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  const refrescarPerfil = useCallback(async () => {
    if (!api.getToken()) {
      setUsuario(null);
      setCargando(false);
      return;
    }
    try {
      setUsuario(await api.obtenerPerfil());
    } catch {
      // Token vencido o inválido: se descarta la sesión
      api.clearToken();
      setUsuario(null);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    refrescarPerfil();
  }, [refrescarPerfil]);

  const login = useCallback(async (nombre, clave) => {
    const { token } = await api.login(nombre, clave);
    api.setToken(token);
    setUsuario(await api.obtenerPerfil());
  }, []);

  const registrarse = useCallback(async (nombre, clave) => {
    await api.registrarse(nombre, clave);
    // Tras registrarse, inicia sesión automáticamente
    const { token } = await api.login(nombre, clave);
    api.setToken(token);
    setUsuario(await api.obtenerPerfil());
  }, []);

  const logout = useCallback(() => {
    api.clearToken();
    setUsuario(null);
  }, []);

  return (
    <AuthContext.Provider value={{ usuario, cargando, login, registrarse, logout, refrescarPerfil }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
