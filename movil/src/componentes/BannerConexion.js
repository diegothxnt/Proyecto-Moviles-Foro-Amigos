import { View, Text } from 'react-native';
import { useRed } from '../contextos/ContextoRed';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

export default function BannerConexion() {
  const { isConnected } = useRed();
  const insets = useSafeAreaInsets();

  if (isConnected) return null;

  return (
    <View style={{ backgroundColor: '#EF4444', paddingTop: insets.top, paddingBottom: 8, alignItems: 'center', flexDirection: 'row', justifyContent: 'center' }}>
      <Ionicons name="cloud-offline" size={16} color="#FFF" style={{ marginRight: 8 }} />
      <Text style={{ color: '#FFF', fontWeight: 'bold', fontSize: 13 }}>Sin conexión a internet</Text>
    </View>
  );
}