import { useCallback, useEffect, useRef, useState } from 'react';
import {
  View, FlatList, Text, KeyboardAvoidingView, Platform,
  ActivityIndicator, Alert, Image, Modal, TouchableOpacity, TextInput,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useHeaderHeight } from '@react-navigation/elements';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../servicios/api';
import { obtenerSocket } from '../servicios/socketCliente';
import { useAutenticacion } from '../contextos/ContextoAutenticacion';
import { useTema } from '../contextos/ContextoTema';
import { useRed } from '../contextos/ContextoRed';
import BurbujaMensaje from '../componentes/BurbujaMensaje';
import BarraEntrada from '../componentes/BarraEntrada';
import { formatearSeparadorDia, mismosDia } from '../utilidades/formatoFecha';

const getEmisorId = (msg) => (!msg || !msg.emisor) ? null : (typeof msg.emisor === 'object' ? msg.emisor._id : msg.emisor);

export default function Conversacion({ route, navigation }) {
  const { chat } = route.params;
  const { usuario } = useAutenticacion();
  const { tema } = useTema();
  const { isConnected } = useRed();
  const headerHeight = useHeaderHeight();

  const [mensajes, setMensajes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [hayMas, setHayMas] = useState(false);
  const [cargandoMas, setCargandoMas] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [bloqueado, setBloqueado] = useState(false);
  
  const [imagenModal, setImagenModal] = useState(null); 
  const [imagenPreview, setImagenPreview] = useState(null); 
  const [colaMensajes, setColaMensajes] = useState([]);

  const listaRef = useRef(null);
  const socketRef = useRef(null);

  const otro = chat.participantes.find((p) => p._id !== usuario._id);

  useFocusEffect(
    useCallback(() => {
      if (otro) {
        setBloqueado(usuario.bloqueados?.includes(otro._id) || false);
      }
    }, [otro, usuario.bloqueados])
  );

  useEffect(() => {
    navigation.setOptions({
      headerTitle: () => (
        <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center' }} onPress={() => navigation.navigate('PerfilContacto', { usuarioId: otro?._id, nombre: otro?.nombre })}>
          {otro?.fotoPerfilUrl ? (
             <Image source={{ uri: otro.fotoPerfilUrl }} style={{ width: 32, height: 32, borderRadius: 16, marginRight: 8 }} />
          ) : (
             <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: tema.colores.primario, marginRight: 8, justifyContent: 'center', alignItems: 'center' }}>
               <Text style={{ color: '#fff', fontSize: 14 }}>{otro?.nombre?.charAt(0)}</Text>
             </View>
          )}
          <Text style={{ color: tema.colores.textoPrincipal, fontWeight: '600', fontSize: 16 }}>{otro?.nombre || 'Chat'}</Text>
        </TouchableOpacity>
      )
    });
  }, [navigation, otro, tema]);

  const cargarInicial = useCallback(async () => {
    try {
      const { data } = await api.get(`/mensajes/${chat._id}`, { params: { limite: 30 } });
      setMensajes([...data.datos].reverse());
      setHayMas(data.paginacion?.hayMas || false);
    } catch (e) {
      Alert.alert('Error', e.error?.mensaje || 'No se pudo cargar el chat');
    } finally { setCargando(false); }
  }, [chat._id]);

  const cargarMas = async () => {
    if (!hayMas || cargandoMas || mensajes.length === 0) return;
    setCargandoMas(true);
    try {
      const masAntiguo = mensajes[0];
      const { data } = await api.get(`/mensajes/${chat._id}`, { params: { antes: masAntiguo.createdAt, limite: 30 } });
      setMensajes((prev) => [...[...data.datos].reverse(), ...prev]);
      setHayMas(data.paginacion?.hayMas || false);
    } catch (e) { console.warn(e); } finally { setCargandoMas(false); }
  };

  useEffect(() => {
    cargarInicial();
    const socket = obtenerSocket();
    if (!socket) return;
    socketRef.current = socket;

    socket.emit('chat:entrar', { chatId: chat._id });

    const alRecibir = (data) => {
      if (data.mensaje.chat !== chat._id) return;
      setMensajes((prev) => {
        if (prev.some((m) => String(m._id) === String(data.mensaje._id))) return prev;
        
        if (data.mensaje.emisor === usuario._id) {
          const tempIndex = prev.findIndex(m => String(m._id).startsWith('temp-') && m.contenido === data.mensaje.contenido);
          if (tempIndex !== -1) {
            const newArr = [...prev];
            newArr[tempIndex] = { ...data.mensaje, estado: 'enviado' };
            return newArr;
          }
        }
        return [...prev, { ...data.mensaje, estado: 'enviado' }];
      });
    };

    const alLeer = (data) => {
      if (data.chatId !== chat._id) return;
      setMensajes((prev) => prev.map((m) => getEmisorId(m) === usuario._id && !m.leidoPor?.includes(data.usuarioId) ? { ...m, leidoPor: [...(m.leidoPor || []), data.usuarioId] } : m));
    };

    socket.on('mensaje:nuevo', alRecibir);
    socket.on('mensaje:leido', alLeer);
    socket.emit('mensaje:leer', { chatId: chat._id });

    return () => {
      socket.off('mensaje:nuevo', alRecibir);
      socket.off('mensaje:leido', alLeer);
      socket.emit('chat:salir', { chatId: chat._id });
    };
  }, [chat._id, cargarInicial, usuario._id]);

  useEffect(() => {
    if (isConnected && colaMensajes.length > 0) {
      colaMensajes.forEach((msg) => enviarTextoReal(msg.contenido, msg._id));
      setColaMensajes([]);
    }
  }, [isConnected, colaMensajes]);

  const enviarTextoReal = (contenido, tempId) => {
    const socket = socketRef.current;
    if (!socket || !socket.connected) return;

    socket.emit('mensaje:enviar', { chatId: chat._id, contenido }, (resp) => {
      if (resp.ok) {
        setMensajes((prev) => {
          const yaExiste = prev.some(m => String(m._id) === String(resp.mensaje._id));
          if (yaExiste) return prev.filter(m => m._id !== tempId);
          return prev.map((m) => m._id === tempId ? { ...resp.mensaje, estado: 'enviado' } : m);
        });
      } else {
        setMensajes((prev) => prev.map((m) => m._id === tempId ? { ...m, estado: 'error' } : m));
        Alert.alert('Error', resp.error?.mensaje || 'No se pudo enviar');
      }
    });
  };

  const enviarTexto = (contenido) => {
    const tempId = `temp-${Date.now()}-${Math.random()}`;
    const msgOptimista = {
      _id: tempId, chat: chat._id, emisor: usuario._id,
      tipo: 'texto', contenido, createdAt: new Date().toISOString(),
      estado: isConnected ? 'enviando' : 'pendiente'
    };
    
    setMensajes((prev) => [...prev, msgOptimista]);

    if (!isConnected) {
      setColaMensajes((prev) => [...prev, { _id: tempId, contenido }]);
      return;
    }
    enviarTextoReal(contenido, tempId);
  };

  const seleccionarImagen = async () => {
    const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permiso.granted) return Alert.alert('Permiso requerido');
    const resultado = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
    if (resultado.canceled) return;
    setImagenPreview({ uri: resultado.assets[0].uri, caption: '' });
  };

  const confirmarEnvioImagen = async () => {
    if (!imagenPreview) return;
    setEnviando(true);
    try {
      const formData = new FormData();
      formData.append('imagen', { uri: imagenPreview.uri, name: imagenPreview.uri.split('/').pop(), type: 'image/jpeg' });
      if (imagenPreview.caption.trim()) formData.append('contenido', imagenPreview.caption.trim());
      
      const { data } = await api.post(`/mensajes/${chat._id}/imagen`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      setMensajes((prev) => {
        if (prev.some((m) => String(m._id) === String(data.datos._id))) return prev;
        return [...prev, { ...data.datos, estado: 'enviado' }];
      });
      setImagenPreview(null);
    } catch (e) {
      Alert.alert('Error', e.error?.mensaje || 'No se pudo subir la imagen');
    } finally { setEnviando(false); }
  };

  useEffect(() => {
    if (mensajes.length > 0) setTimeout(() => listaRef.current?.scrollToEnd({ animated: true }), 50);
  }, [mensajes.length]);

  const renderItem = ({ item, index }) => {
    const anterior = mensajes[index - 1];
    const siguiente = mensajes[index + 1];
    const idActual = getEmisorId(item);
    const esMio = idActual === usuario._id;
    const esAnteriorMismoEmisor = anterior && getEmisorId(anterior) === idActual && mismosDia(anterior.createdAt, item.createdAt);
    const esSiguienteMismoEmisor = siguiente && getEmisorId(siguiente) === idActual && mismosDia(siguiente.createdAt, item.createdAt);
    const mostrarSeparador = !anterior || !mismosDia(anterior.createdAt, item.createdAt);

    return (
      <>
        {mostrarSeparador && (
          <View style={{ alignItems: 'center', marginVertical: 10 }}>
            <Text style={{ backgroundColor: tema.colores.acentoSuave, color: tema.colores.acento, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 10, fontSize: 12, fontWeight: '600', overflow: 'hidden' }}>
              {formatearSeparadorDia(item.createdAt)}
            </Text>
          </View>
        )}
        <BurbujaMensaje mensaje={item} esMio={esMio} esAnteriorMismoEmisor={esAnteriorMismoEmisor} esSiguienteMismoEmisor={esSiguienteMismoEmisor} onPressImagen={setImagenModal} />
      </>
    );
  };

  if (cargando) return <View style={{ flex: 1, justifyContent: 'center', backgroundColor: tema.colores.fondo }}><ActivityIndicator size="large" color={tema.colores.acento} /></View>;

  return (
    // 🔥 FIX TECLADO: Usamos padding para ambos y pasamos la altura del header
    <KeyboardAvoidingView 
      style={{ flex: 1, backgroundColor: tema.colores.fondo }} 
      behavior="padding"
      keyboardVerticalOffset={Platform.OS === 'ios' ? headerHeight : 0}
    >
      <FlatList
        ref={listaRef}
        data={mensajes}
        keyExtractor={(item) => item._id ? String(item._id) : String(Math.random())}
        renderItem={renderItem}
        contentContainerStyle={{ paddingVertical: 10 }}
        onStartReached={cargarMas}
        onStartReachedThreshold={0.3}
        ListHeaderComponent={cargandoMas ? <ActivityIndicator color={tema.colores.acento} style={{ marginVertical: 12 }} /> : null}
        ListEmptyComponent={<View style={{ alignItems: 'center', padding: 40 }}><Text style={{ color: tema.colores.textoSecundario }}>Sé el primero en escribir 👋</Text></View>}
      />

      {bloqueado ? (
        <View style={{ padding: 20, backgroundColor: tema.colores.tarjeta, alignItems: 'center', borderTopWidth: 1, borderTopColor: tema.colores.borde }}>
          <Text style={{ color: tema.colores.error, fontWeight: 'bold', textAlign: 'center' }}>Has bloqueado a este contacto.{'\n'}Desbloquéalo en su perfil para escribir.</Text>
        </View>
      ) : (
        <BarraEntrada onEnviar={enviarTexto} onAdjuntar={seleccionarImagen} enviando={enviando} />
      )}

      {/* Modales omitidos por brevedad, son los mismos del mensaje anterior */}
      <Modal visible={!!imagenModal} transparent statusBarTranslucent onRequestClose={() => setImagenModal(null)}>
        <View style={{ flex: 1, backgroundColor: '#000' }}>
          <TouchableOpacity style={{ position: 'absolute', top: 40, right: 20, zIndex: 10, padding: 10, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20 }} onPress={() => setImagenModal(null)}>
            <Ionicons name="close" size={24} color="#fff" />
          </TouchableOpacity>
          {imagenModal && <Image source={{ uri: imagenModal }} style={{ flex: 1, width: '100%', height: '100%' }} resizeMode="contain" />}
        </View>
      </Modal>

      <Modal visible={!!imagenPreview} animationType="slide" onRequestClose={() => setImagenPreview(null)}>
        <View style={{ flex: 1, backgroundColor: '#000' }}>
          <Image source={{ uri: imagenPreview?.uri }} style={{ flex: 1 }} resizeMode="contain" />
          <View style={{ padding: 20, backgroundColor: '#111' }}>
            <TextInput style={{ backgroundColor: '#333', color: '#fff', padding: 15, borderRadius: 10, marginBottom: 15 }} placeholder="Añadir un comentario..." placeholderTextColor="#888" value={imagenPreview?.caption} onChangeText={(v) => setImagenPreview({ ...imagenPreview, caption: v })} />
            <View style={{ flexDirection: 'row', gap: 10 }}>
               <TouchableOpacity style={{ flex: 1, padding: 15, backgroundColor: '#333', borderRadius: 10, alignItems: 'center' }} onPress={() => setImagenPreview(null)}><Text style={{ color: '#fff', fontWeight: '600' }}>Cancelar</Text></TouchableOpacity>
               <TouchableOpacity style={{ flex: 1, padding: 15, backgroundColor: tema.colores.primario, borderRadius: 10, alignItems: 'center' }} onPress={confirmarEnvioImagen} disabled={enviando}>{enviando ? <ActivityIndicator color="#fff" /> : <Text style={{ color: '#fff', fontWeight: 'bold' }}>Enviar</Text>}</TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}