// =========================================================
// Navegación de autenticación: un solo screen con animación slide
// =========================================================
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AuthDeslizante from '../componentes/AuthDeslizante';

const Stack = createNativeStackNavigator();

export default function NavegacionAutenticacion() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="AuthDeslizante" component={AuthDeslizante} />
    </Stack.Navigator>
  );
}