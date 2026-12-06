// =========================================================
// Solicitudes — bandeja de entrada de likes recibidos
// - Usuarios que me dieron like y aún no decidí
// - Aceptar → match + chat
// - Rechazar → descarta
// =========================================================
import { useState, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet, Image, TouchableOpacity,
  ActivityIndicator, Alert, RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { api } from '../servicios/api';
import { useTema } from '../contextos/ContextoTema';

export default function Solicitudes({ navigation }) {
  const { tema } = useTema();
  const [solicitudes, setSolicitudes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);

  const cargar = useCallback(async () => {
    try {
      const { data } = await api.get('/descubrimiento/solicitudes');
      setSolicitudes(data.datos || []);
    } catch (e) {
      console.warn('Error al cargar solicitudes:', e);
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

  const decidir = async (usuario, tipo) => {
    const original = solicitudes;
    setSolicitudes((prev) => prev.filter((u) => u._id !== usuario._id));
    try {
      const { data } = await api.post('/descubrimiento/decidir', {
        receptorId: usuario._id,
        tipo,
      });
      if (data.datos.amistad) {
        Alert.alert(
          '¡Match! 💫',
          `Tú y ${usuario.nombre} se gustaron mutuamente`,
          [{ text: 'Ir a chats', onPress: () => navigation.navigate('ChatsTab') }]
        );
      }
    } catch (e) {
      setSolicitudes(original);
      Alert.alert('Error', e.error?.mensaje || 'No se pudo registrar');
    }
  };

  if (cargando) {
    return (
      <View style={estilos(tema).centrado}>
        <ActivityIndicator size="large" color={tema.colores.primario} />
      </View>
    );
  }

  if (solicitudes.length === 0) {
    return (
      <View style={estilos(tema).centrado}>
        <Ionicons
          name="heart-dislike-outline"
          size={72}
          color={tema.colores.textoSecundario}
        />
        <Text
          style={{
            color: tema.colores.textoPrincipal,
            fontSize: 18,
            fontWeight: '700',
            marginTop: 16,
          }}
        >
          Sin solicitudes
        </Text>
        <Text
          style={{
            color: tema.colores.textoSecundario,
            textAlign: 'center',
            marginTop: 6,
            paddingHorizontal: 40,
          }}
        >
          Cuando alguien te dé like, aparecerá aquí.
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      style={{ backgroundColor: tema.colores.fondo }}
      contentContainerStyle={{ padding: 16, gap: 12 }}
      data={solicitudes}
      keyExtractor={(u) => u._id}
      refreshControl={
        <RefreshControl
          refreshing={refrescando}
          onRefresh={() => {
            setRefrescando(true);
            cargar();
          }}
          tintColor={tema.colores.primario}
        />
      }
      renderItem={({ item }) => {
        const est = estilos(tema);
        return (
          <View style={est.tarjeta}>
            <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
              {item.fotoPerfilUrl ? (
                <Image source={{ uri: item.fotoPerfilUrl }} style={est.avatar} />
              ) : (
                <LinearGradient
                  colors={[tema.colores.primario, tema.colores.gradienteBotonFin]}
                  style={[
                    est.avatar,
                    { justifyContent: 'center', alignItems: 'center' },
                  ]}
                >
                  <Text style={{ color: '#fff', fontSize: 22, fontWeight: '800' }}>
                    {(item.nombre || '?').charAt(0).toUpperCase()}
                  </Text>
                </LinearGradient>
              )}
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={est.nombre} numberOfLines={1}>
                  {item.nombre}
                  {item.edad ? `, ${item.edad}` : ''}
                </Text>
                <Text style={est.subtitulo} numberOfLines={1}>
                  @{item.nombreUsuario}
                  {item.ciudad ? ` · ${item.ciudad}` : ''}
                </Text>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    marginTop: 4,
                  }}
                >
                  <Ionicons name="heart" size={12} color={tema.colores.primario} />
                  <Text
                    style={{
                      fontSize: 11,
                      color: tema.colores.primario,
                      marginLeft: 4,
                      fontWeight: '600',
                    }}
                  >
                    Te dio like
                  </Text>
                </View>
              </View>
            </View>

            <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
              <TouchableOpacity
                style={[est.boton, est.botonRechazar]}
                onPress={() => decidir(item, 'rechazar')}
              >
                <Ionicons name="close" size={20} color={tema.colores.error} />
                <Text
                  style={{
                    color: tema.colores.error,
                    fontWeight: '700',
                    marginLeft: 4,
                  }}
                >
                  Pasar
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[est.boton, est.botonAceptar]}
                onPress={() => decidir(item, 'aceptar')}
              >
                <Ionicons name="heart" size={18} color="#fff" />
                <Text
                  style={{ color: '#fff', fontWeight: '700', marginLeft: 4 }}
                >
                  Aceptar
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        );
      }}
    />
  );
}

function estilos(tema) {
  return StyleSheet.create({
    centrado: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: tema.colores.fondo,
      padding: 24,
    },
    tarjeta: {
      backgroundColor: tema.colores.tarjeta,
      borderRadius: 16,
      padding: 16,
      borderWidth: 1,
      borderColor: tema.colores.tarjetaBorder,
    },
    avatar: { width: 56, height: 56, borderRadius: 28 },
    nombre: {
      fontSize: 16,
      fontWeight: '700',
      color: tema.colores.textoPrincipal,
    },
    subtitulo: {
      fontSize: 13,
      color: tema.colores.textoSecundario,
      marginTop: 2,
    },
    boton: {
      flex: 1,
      height: 42,
      borderRadius: 10,
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
    },
    botonRechazar: {
      borderColor: tema.colores.error,
      backgroundColor: tema.colores.errorFondo,
    },
    botonAceptar: {
      backgroundColor: tema.colores.primario,
      borderColor: tema.colores.primario,
    },
  });
}