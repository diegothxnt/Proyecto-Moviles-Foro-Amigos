import { createContext, useContext, useEffect, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';

const ContextoRed = createContext(null);

export function ProveedorRed({ children }) {
  const [isConnected, setIsConnected] = useState(true);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsConnected(state.isConnected);
    });
    return () => unsubscribe();
  }, []);

  return (
    <ContextoRed.Provider value={{ isConnected }}>
      {children}
    </ContextoRed.Provider>
  );
}

export function useRed() {
  return useContext(ContextoRed);
}