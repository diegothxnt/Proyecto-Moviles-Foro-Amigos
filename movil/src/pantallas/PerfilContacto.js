import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Image, ScrollView, ActivityIndicator, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../servicios/api';
import { useTema } from '../contextos/ContextoTema';
import { useAutenticacion } from '../contextos/ContextoAutenticacion';

export default function PerfilContacto({ route, navigation }) {
  const { usuarioId, nombre } = route.params;
  const { tema } = useTema();
  const { usuario, actualizarUsuario } = useAutenticacion();
  
  const [perfil, setPerfil] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [procesando, setProcesando] = useState(false);

  const estaBloqueado = usuario?.bloqueados?.includes(usuarioId);

  useEffect(() => {
    navigation.setOptions({ title: nombre || 'Perfil' });
    (async () => {
      try {
        const { data } = await api.get(`/usuarios/${usuarioId}`);
        setPerfil(data.datos);
      } catch (e) { console.warn(e); } finally { setCargando(false); }
    })();
  }, [usuarioId]);

  const alternarBloqueo = async () => {
    setProcesando(true);
    try {
      const { data } = await api.post(`/usuarios/${usuarioId}/bloquear`);
      
      // Actualizamos el estado global del usuario
      const nuevosBloqueados = data.datos.bloqueado 
        ? [...(usuario.bloqueados || []), usuarioId]
        : (usuario.bloqueados || []).filter(id => id !== usuarioId);
        
      await actualizarUsuario({ ...usuario, bloqueados: nuevosBloqueados });
      Alert.alert('Listo', data.datos.bloqueado ? 'Usuario bloqueado' : 'Usuario desbloqueado');
    } catch (e) {
      Alert.alert('Error', 'No se pudo procesar la solicitud');
    } finally { setProcesando(false); }
  };

  if (cargando) return <View style={{ flex: 1, backgroundColor: tema.colores.fondo, justifyContent: 'center' }}><ActivityIndicator color={tema.colores.primario} /></View>;
  if (!perfil) return <View style={{ flex: 1, backgroundColor: tema.colores.fondo, justifyContent: 'center' }}><Text style={{ color: '#fff', textAlign: 'center' }}>No se pudo cargar el perfil</Text></View>;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: tema.colores.fondo }}>
      <View style={{ alignItems: 'center', padding: 30 }}>
        {perfil.fotoPerfilUrl ? (
          <Image source={{ uri: perfil.fotoPerfilUrl }} style={{ width: 120, height: 120, borderRadius: 60 }} />
        ) : (
          <View style={{ width: 120, height: 120, borderRadius: 60, backgroundColor: tema.colores.primarioSuave, justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ fontSize: 48, color: tema.colores.primario, fontWeight: '700' }}>{(perfil.nombre || '?').charAt(0).toUpperCase()}</Text>
          </View>
        )}
        <Text style={{ fontSize: 22, fontWeight: '700', color: tema.colores.textoPrincipal, marginTop: 12 }}>{perfil.nombre}</Text>
        <Text style={{ color: tema.colores.textoSecundario }}>@{perfil.nombreUsuario}</Text>
      </View>
      
      <View style={{ backgroundColor: tema.colores.tarjeta, margin: 16, padding: 16, borderRadius: 16, borderWidth: 1, borderColor: tema.colores.borde }}>
        <Text style={{ fontSize: 12, color: tema.colores.primario, fontWeight: '700', textTransform: 'uppercase', marginBottom: 10 }}>Información</Text>
        <Text style={{ color: tema.colores.textoSecundario, fontSize: 13 }}>Ciudad</Text>
        <Text style={{ color: tema.colores.textoPrincipal, fontSize: 15, marginBottom: 10 }}>{perfil.ciudad || '—'}</Text>
        <Text style={{ color: tema.colores.textoSecundario, fontSize: 13 }}>Edad</Text>
        <Text style={{ color: tema.colores.textoPrincipal, fontSize: 15, marginBottom: 10 }}>{perfil.edad || '—'}</Text>
        <Text style={{ color: tema.colores.textoSecundario, fontSize: 13 }}>Biografía</Text>
        <Text style={{ color: tema.colores.textoPrincipal, fontSize: 15 }}>{perfil.biografia || '—'}</Text>
      </View>

      {/* 🔥 Botón de Bloqueo */}
      <TouchableOpacity 
        style={{ margin: 16, padding: 15, borderRadius: 12, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', backgroundColor: estaBloqueado ? tema.colores.inputFondo : tema.colores.errorFondo, borderWidth: 1, borderColor: tema.colores.error }}
        onPress={alternarBloqueo}
        disabled={procesando}
      >
        {procesando ? <ActivityIndicator color={tema.colores.error} /> : (
          <>
            <Ionicons name={estaBloqueado ? "lock-open" : "ban"} size={20} color={tema.colores.error} style={{ marginRight: 8 }} />
            <Text style={{ color: tema.colores.error, fontWeight: 'bold', fontSize: 16 }}>{estaBloqueado ? 'Desbloquear usuario' : 'Bloquear usuario'}</Text>
          </>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}