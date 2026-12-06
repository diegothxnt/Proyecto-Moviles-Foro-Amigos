// =========================================================
// Contexto de tema (FORZADO a oscuro por requisito del cliente)
// Se mantiene la estructura para poder alternar en el futuro,
// pero el valor inicial y único es 'oscuro'.
// =========================================================
import { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { temaClaro, temaOscuro } from '../utilidades/tema';
import { CLAVES_STORAGE } from '../utilidades/constantes';

const ContextoTema = createContext(null);

export function ProveedorTema({ children }) {
  // Forzamos oscuro siempre
  const [modo] = useState('oscuro');

  // Por si más adelante quieres volver a permitir cambio
  const alternar = async () => {
    // Deshabilitado: la app usa solo tema oscuro
  };

  const tema = modo === 'oscuro' ? temaOscuro : temaClaro;

  return (
    <ContextoTema.Provider value={{ tema, modo, alternar }}>
      {children}
    </ContextoTema.Provider>
  );
}

export function useTema() {
  const ctx = useContext(ContextoTema);
  if (!ctx) throw new Error('useTema debe usarse dentro de ProveedorTema');
  return ctx;
}