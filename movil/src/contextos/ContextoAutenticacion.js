// =========================================================
// Contexto de autenticación
// =========================================================
import { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api, setOnUnauthorized } from '../servicios/api';
import { conectarSocket, desconectarSocket } from '../servicios/socketCliente';
import { CLAVES_STORAGE } from '../utilidades/constantes';

const ContextoAutenticacion = createContext(null);

export function ProveedorAutenticacion({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [token, setToken] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    setOnUnauthorized(() => {
      setToken(null);
      setUsuario(null);
      desconectarSocket();
    });
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const [tokenGuardado, usuarioGuardado] = await Promise.all([
          AsyncStorage.getItem(CLAVES_STORAGE.TOKEN),
          AsyncStorage.getItem(CLAVES_STORAGE.USUARIO),
        ]);

        if (tokenGuardado && usuarioGuardado) {
          setToken(tokenGuardado);
          setUsuario(JSON.parse(usuarioGuardado));
          conectarSocket(tokenGuardado);

          try {
            const { data } = await api.get('/usuarios/yo');
            if (data.ok) {
              setUsuario(data.datos);
              await AsyncStorage.setItem(CLAVES_STORAGE.USUARIO, JSON.stringify(data.datos));
            }
          } catch (e) {}
        }
      } finally {
        setCargando(false);
      }
    })();
  }, []);

  const guardarSesion = async (nuevoToken, nuevoUsuario) => {
    await AsyncStorage.multiSet([
      [CLAVES_STORAGE.TOKEN, nuevoToken],
      [CLAVES_STORAGE.USUARIO, JSON.stringify(nuevoUsuario)],
    ]);
    setToken(nuevoToken);
    setUsuario(nuevoUsuario);
    conectarSocket(nuevoToken);
  };

  const iniciarSesion = async (correo, contrasena) => {
    const { data } = await api.post('/autenticacion/inicio-sesion', { correo, contrasena });
    await guardarSesion(data.datos.token, data.datos.usuario);
    return data;
  };

  const registrar = async (formData) => {
    const { data } = await api.post('/autenticacion/registro', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    await guardarSesion(data.datos.token, data.datos.usuario);
    return data;
  };

  const cerrarSesion = async () => {
    // Desconectar primero para evitar peticiones residuales
    desconectarSocket();
    await AsyncStorage.multiRemove([CLAVES_STORAGE.TOKEN, CLAVES_STORAGE.USUARIO]);
    setToken(null);
    setUsuario(null);
  };

  const actualizarUsuario = async (nuevoUsuario) => {
    setUsuario(nuevoUsuario);
    await AsyncStorage.setItem(CLAVES_STORAGE.USUARIO, JSON.stringify(nuevoUsuario));
  };

  return (
    <ContextoAutenticacion.Provider value={{ usuario, token, cargando, iniciarSesion, registrar, cerrarSesion, actualizarUsuario }}>
      {children}
    </ContextoAutenticacion.Provider>
  );
}

export function useAutenticacion() {
  const ctx = useContext(ContextoAutenticacion);
  if (!ctx) throw new Error('useAutenticacion debe usarse dentro de ProveedorAutenticacion');
  return ctx;
}