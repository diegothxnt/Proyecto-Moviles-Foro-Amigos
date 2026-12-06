import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ProveedorTema } from './src/contextos/ContextoTema';
import { ProveedorAutenticacion } from './src/contextos/ContextoAutenticacion';
import { ProveedorRed } from './src/contextos/ContextoRed';
import SplashAnimado from './src/componentes/SplashAnimado';
import Aplicacion from './src/Aplicacion';

export default function App() {
  const [splashListo, setSplashListo] = useState(false);

  return (
    <SafeAreaProvider>
      <ProveedorTema>
        <ProveedorRed>
          <ProveedorAutenticacion>
            <StatusBar style="light" />
            {!splashListo ? (
              <SplashAnimado onFinish={() => setSplashListo(true)} />
            ) : (
              <Aplicacion />
            )}
          </ProveedorAutenticacion>
        </ProveedorRed>
      </ProveedorTema>
    </SafeAreaProvider>
  );
}