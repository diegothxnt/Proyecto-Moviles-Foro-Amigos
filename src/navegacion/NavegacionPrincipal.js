import { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Descubrir from '../pantallas/Descubrir';
import Solicitudes from '../pantallas/Solicitudes';
import ListaChats from '../pantallas/ListaChats';
import Perfil from '../pantallas/Perfil';
import Conversacion from '../pantallas/Conversacion';
import PerfilContacto from '../pantallas/PerfilContacto';
import { useTema } from '../contextos/ContextoTema';
import { obtenerSocket } from '../servicios/socketCliente';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function StackChats() {
  const { tema } = useTema();
  return (
    <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: tema.colores.tarjeta }, headerTitleStyle: { color: tema.colores.textoPrincipal, fontWeight: '600' }, headerTintColor: tema.colores.primario }}>
      <Stack.Screen name="ListaChats" component={ListaChats} options={{ title: 'Chats' }} />
      <Stack.Screen name="Conversacion" component={Conversacion} options={{ title: 'Conversación' }} />
      <Stack.Screen name="PerfilContacto" component={PerfilContacto} options={{ title: 'Perfil' }} />
    </Stack.Navigator>
  );
}

export default function NavegacionPrincipal() {
  const { tema } = useTema();
  const insets = useSafeAreaInsets();
  
  // Estados para los contadores
  const [badgeChats, setBadgeChats] = useState(0);
  const [badgeSolicitudes, setBadgeSolicitudes] = useState(0);

  useEffect(() => {
    const socket = obtenerSocket();
    if (!socket) return;
    
    const handleMensaje = () => setBadgeChats(prev => prev + 1);
    const handleSolicitud = () => setBadgeSolicitudes(prev => prev + 1);
    
    socket.on('notificacion:mensaje', handleMensaje);
    socket.on('notificacion:solicitud', handleSolicitud);
    
    return () => { 
      socket.off('notificacion:mensaje', handleMensaje); 
      socket.off('notificacion:solicitud', handleSolicitud); 
    };
  }, []);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: tema.colores.tarjeta },
        headerTitleStyle: { color: tema.colores.textoPrincipal, fontWeight: '600' },
        headerTintColor: tema.colores.primario,
        tabBarHideOnKeyboard: true,
        tabBarStyle: { backgroundColor: tema.colores.tarjeta, borderTopColor: tema.colores.borde, height: 62 + insets.bottom, paddingBottom: insets.bottom > 0 ? insets.bottom : 8, paddingTop: 6 },
        tabBarActiveTintColor: tema.colores.primario,
        tabBarInactiveTintColor: tema.colores.textoSecundario,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarIcon: ({ color, focused, size }) => {
          let iconName;
          if (route.name === 'DescubrirTab') iconName = focused ? 'flame' : 'flame-outline';
          else if (route.name === 'SolicitudesTab') iconName = focused ? 'heart' : 'heart-outline';
          else if (route.name === 'ChatsTab') iconName = focused ? 'chatbubbles' : 'chatbubbles-outline';
          else if (route.name === 'PerfilTab') iconName = focused ? 'person' : 'person-outline';
          return <Ionicons name={iconName} size={size || 22} color={color} />;
        },
      })}
    >
      <Tab.Screen name="DescubrirTab" component={Descubrir} options={{ title: 'Descubrir', tabBarLabel: 'Descubrir' }} />
      
      <Tab.Screen 
        name="SolicitudesTab" 
        component={Solicitudes} 
        options={{ 
          title: 'Solicitudes', 
          tabBarLabel: 'Solicitudes',
          tabBarBadge: badgeSolicitudes > 0 ? badgeSolicitudes : null,
          tabBarBadgeStyle: { backgroundColor: '#EF4444', color: '#fff' } // 🔥 Badge numérico rojo
        }} 
        listeners={{ tabPress: () => setBadgeSolicitudes(0) }} 
      />
      
      <Tab.Screen 
        name="ChatsTab" 
        component={StackChats} 
        options={{ 
          headerShown: false, 
          tabBarLabel: 'Chats',
          tabBarBadge: badgeChats > 0 ? badgeChats : null,
          tabBarBadgeStyle: { backgroundColor: '#EF4444', color: '#fff' }
        }} 
        listeners={{ tabPress: () => setBadgeChats(0) }} 
      />
      
      <Tab.Screen name="PerfilTab" component={Perfil} options={{ title: 'Mi perfil', tabBarLabel: 'Perfil' }} />
    </Tab.Navigator>
  );
}