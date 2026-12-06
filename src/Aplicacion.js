import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { ActivityIndicator, View } from 'react-native';
import { useAutenticacion } from './contextos/ContextoAutenticacion';
import { useTema } from './contextos/ContextoTema';
import { ProveedorRed } from './contextos/ContextoRed';
import BannerConexion from './componentes/BannerConexion';
import NavegacionAutenticacion from './navegacion/NavegacionAutenticacion';
import NavegacionPrincipal from './navegacion/NavegacionPrincipal';

export default function Aplicacion() {
  const { usuario, cargando } = useAutenticacion();
  const { tema, modo } = useTema();

  if (cargando) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: tema.colores.fondo }}>
        <ActivityIndicator size="large" color={tema.colores.acento} />
      </View>
    );
  }

  const temaNav = modo === 'oscuro' ? {
      ...DarkTheme,
      colors: { ...DarkTheme.colors, primary: tema.colores.acento, background: tema.colores.fondo, card: tema.colores.tarjeta, text: tema.colores.textoPrincipal, border: tema.colores.borde },
    } : {
      ...DefaultTheme,
      colors: { ...DefaultTheme.colors, primary: tema.colores.acento, background: tema.colores.fondo, card: tema.colores.tarjeta, text: tema.colores.textoPrincipal, border: tema.colores.borde },
    };

  return (
    <ProveedorRed>
      <BannerConexion />
      <NavigationContainer key={usuario ? 'app' : 'auth'} theme={temaNav}>
        {usuario ? <NavegacionPrincipal /> : <NavegacionAutenticacion />}
      </NavigationContainer>
    </ProveedorRed>
  );
}