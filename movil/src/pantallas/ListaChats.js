// =========================================================
// Lista de chats con opciones de Archivar/Eliminar
// =========================================================
import { useCallback, useState } from 'react';
import { View, FlatList, ActivityIndicator, Text, RefreshControl, TouchableOpacity, Modal, Pressable, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../servicios/api';
import { useAutenticacion } from '../contextos/ContextoAutenticacion';
import { useTema } from '../contextos/ContextoTema';
import ItemChat from '../componentes/ItemChat';

export default function ListaChats({ navigation }) {
  const { tema } = useTema();
  const { usuario } = useAutenticacion();
  const [chats, setChats] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [chatSeleccionado, setChatSeleccionado] = useState(null);

  const cargar = async () => {
    try {
      const { data } = await api.get('/chats');
      // Ordenamos para que los archivados queden abajo (opcional)
      const sorted = data.datos.sort((a, b) => (a.estaArchivado === b.estaArchivado ? 0 : a.estaArchivado ? 1 : -1));
      setChats(sorted);
    } catch (e) { console.warn(e); } finally { setCargando(false); setRefrescando(false); }
  };

  useFocusEffect(useCallback(() => { cargar(); }, []));

  const archivar = async () => {
    try {
      await api.patch(`/chats/${chatSeleccionado._id}/archivar`);
      setChatSeleccionado(null);
      cargar();
    } catch (e) { Alert.alert('Error', 'No se pudo archivar'); }
  };

  const eliminar = () => {
    Alert.alert('Eliminar chat', '¿Deseas eliminar este chat?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: async () => {
          try {
            await api.delete(`/chats/${chatSeleccionado._id}`);
            setChatSeleccionado(null);
            cargar();
          } catch (e) { Alert.alert('Error', 'No se pudo eliminar'); }
        }
      }
    ]);
  };

  if (cargando) return <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: tema.colores.fondo }}><ActivityIndicator size="large" color={tema.colores.primario} /></View>;

  if (chats.length === 0) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: tema.colores.fondo, padding: 24 }}>
        <Ionicons name="chatbubbles-outline" size={72} color={tema.colores.textoSecundario} />
        <Text style={{ color: tema.colores.textoPrincipal, fontSize: 18, fontWeight: '700', marginTop: 16 }}>Sin chats aún</Text>
      </View>
    );
  }

  return (
    <>
      <FlatList
        style={{ backgroundColor: tema.colores.fondo }}
        data={chats}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => (
          <ItemChat 
            chat={item} 
            usuarioActual={usuario} 
            onPress={() => navigation.navigate('Conversacion', { chat: item })} 
            onLongPress={() => setChatSeleccionado(item)}
          />
        )}
        refreshControl={<RefreshControl refreshing={refrescando} onRefresh={() => { setRefrescando(true); cargar(); }} tintColor={tema.colores.primario} />}
      />

      {/* MODAL DE OPCIONES */}
      <Modal visible={!!chatSeleccionado} transparent animationType="fade" onRequestClose={() => setChatSeleccionado(null)}>
        <Pressable style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }} onPress={() => setChatSeleccionado(null)}>
          <View style={{ backgroundColor: tema.colores.tarjeta, padding: 20, borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingBottom: 40 }}>
            <Text style={{ textAlign: 'center', color: tema.colores.textoSecundario, marginBottom: 20, fontWeight: 'bold' }}>Opciones de Chat</Text>
            
            <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 15 }} onPress={archivar}>
              <Ionicons name="archive-outline" size={24} color={tema.colores.textoPrincipal} style={{ marginRight: 15 }} />
              <Text style={{ fontSize: 16, color: tema.colores.textoPrincipal }}>{chatSeleccionado?.estaArchivado ? 'Desarchivar chat' : 'Archivar chat'}</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 15 }} onPress={eliminar}>
              <Ionicons name="trash-outline" size={24} color={tema.colores.error} style={{ marginRight: 15 }} />
              <Text style={{ fontSize: 16, color: tema.colores.error }}>Eliminar chat</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>
    </>
  );
}