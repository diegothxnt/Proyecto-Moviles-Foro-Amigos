// =========================================================
// Descubrir — feed de swipe con recarga automática
// =========================================================
import { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ActivityIndicator, Alert,
  TouchableOpacity, RefreshControl, ScrollView,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../servicios/api';
import { useTema } from '../contextos/ContextoTema';
import TarjetaPerfil from '../componentes/TarjetaPerfil';

export default function Descubrir({ navigation }) {
  const { tema } = useTema();
  const [candidatos, setCandidatos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    setError('');
    try {
      const { data } = await api.get('/descubrimiento', { params: { limite: 20 } });
      setCandidatos(data.datos || []);
    } catch (e) {
      setError(e.error?.mensaje || 'Error al cargar candidatos');
    } finally {
      setCargando(false);
      setRefrescando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const decidir = async (candidato, tipo) => {
    // 1. Quitamos la tarjeta actual para dar feedback visual inmediato
    setCandidatos((prev) => prev.filter((c) => c._id !== candidato._id));
    
    try {
      const { data } = await api.post('/descubrimiento/decidir', {
        receptorId: candidato._id,
        tipo,
      });
      
      if (data.datos.amistad) {
        Alert.alert('¡Match! 💫', 'Se gustaron mutuamente', [
          { text: 'Ver chats', onPress: () => navigation.navigate('ChatsTab') },
        ]);
      }
      
      // 2. Recargamos para traer los siguientes perfiles disponibles
      cargar();
      
    } catch (e) {
      // 3. Rollback completo si falla
      setCandidatos((prev) => [candidato, ...prev]);
      Alert.alert('Error', e.error?.mensaje || 'No se pudo registrar');
    }
  };

  if (cargando) {
    return (
      <View style={estilos(tema).centrado}>
        <ActivityIndicator size="large" color={tema.colores.primario} />
        <Text style={{ color: tema.colores.textoSecundario, marginTop: 12 }}>
          Buscando personas...
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={estilos(tema).centrado}>
        <Ionicons name="cloud-offline-outline" size={64} color={tema.colores.textoSecundario} />
        <Text style={{ color: tema.colores.textoPrincipal, fontSize: 16, fontWeight: '600', textAlign: 'center', paddingHorizontal: 30, marginTop: 16 }}>
          {error}
        </Text>
        <TouchableOpacity onPress={cargar} style={{ marginTop: 20, backgroundColor: tema.colores.primario, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 }}>
          <Text style={{ color: '#fff', fontWeight: '700' }}>Reintentar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (candidatos.length === 0) {
    return (
      <ScrollView
        contentContainerStyle={estilos(tema).centrado}
        refreshControl={
          <RefreshControl refreshing={refrescando} onRefresh={() => { setRefrescando(true); cargar(); }} tintColor={tema.colores.primario} />
        }
      >
        <Ionicons name="checkmark-done-circle-outline" size={72} color={tema.colores.primario} />
        <Text style={{ color: tema.colores.textoPrincipal, fontSize: 20, fontWeight: '700', marginTop: 16, marginBottom: 8 }}>
          ¡Estás al día!
        </Text>
        <Text style={{ color: tema.colores.textoSecundario, textAlign: 'center', paddingHorizontal: 40, lineHeight: 20 }}>
          No hay nuevos perfiles por ahora.{'\n'}Desliza hacia abajo para recargar.
        </Text>
        <TouchableOpacity onPress={cargar} style={{ marginTop: 24, backgroundColor: tema.colores.primarioSuave, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Ionicons name="refresh" size={16} color={tema.colores.primario} />
          <Text style={{ color: tema.colores.primario, fontWeight: '700' }}>Recargar ahora</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  const actual = candidatos[0];
  return (
    <View style={estilos(tema).contenedor}>
      <TarjetaPerfil
        key={actual._id}
        usuario={actual}
        onAceptar={() => decidir(actual, 'aceptar')}
        onRechazar={() => decidir(actual, 'rechazar')}
      />
    </View>
  );
}

function estilos(tema) {
  return StyleSheet.create({
    contenedor: { flex: 1, backgroundColor: tema.colores.fondo, paddingVertical: 20 },
    centrado: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: tema.colores.fondo, paddingVertical: 40 },
  });
}