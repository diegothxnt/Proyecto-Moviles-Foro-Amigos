import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons'; // 🔥 Añadido
import { useTema } from '../contextos/ContextoTema';
import { formatearListaChats } from '../utilidades/formatoFecha';

export default function ItemChat({ chat, usuarioActual, onPress, onLongPress }) {
  const { tema } = useTema();
  const estilo = crearEstilos(tema);

  const otro = chat.participantes.find(
    (p) => p._id !== usuarioActual._id
  ) || { nombre: 'Usuario', nombreUsuario: 'usuario' };

  const ultimo = chat.ultimoMensaje;
  const esMio = ultimo?.emisor === usuarioActual._id;
  const textoUltimo = ultimo
    ? `${esMio ? 'Tú: ' : ''}${
        ultimo.tipo === 'imagen' ? '📷 Imagen' : ultimo.contenido
      }`
    : 'Sin mensajes aún';

  return (
    <TouchableOpacity 
      style={[estilo.fila, chat.estaArchivado && { opacity: 0.5 }]} // 🔥 OPACIDAD SI ESTÁ ARCHIVADO
      onPress={onPress} 
      onLongPress={onLongPress} 
      delayLongPress={300}
      activeOpacity={0.7}
    >
      <View style={estilo.avatarContenedor}>
        {otro.fotoPerfilUrl ? (
          <Image source={{ uri: otro.fotoPerfilUrl }} style={estilo.avatar} />
        ) : (
          <View style={[estilo.avatar, estilo.avatarVacio]}>
            <Text style={estilo.inicial}>
              {(otro.nombre || '?').charAt(0).toUpperCase()}
            </Text>
          </View>
        )}
      </View>

      <View style={estilo.contenido}>
        <View style={estilo.lineaSup}>
          <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
            <Text style={estilo.nombre} numberOfLines={1}>
              {otro.nombre}
            </Text>
            {/* 🔥 ICONO DE ARCHIVADO */}
            {chat.estaArchivado && (
              <Ionicons name="archive" size={14} color={tema.colores.textoSecundario} style={{ marginLeft: 6 }} />
            )}
          </View>
          <Text style={estilo.hora}>
            {formatearListaChats(chat.ultimoMensajeFecha || chat.updatedAt)}
          </Text>
        </View>
        <Text style={estilo.ultimo} numberOfLines={1}>
          {textoUltimo}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

function crearEstilos(tema) {
  return StyleSheet.create({
    fila: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 14, backgroundColor: tema.colores.tarjeta },
    avatarContenedor: { marginRight: 12 },
    avatar: { width: 54, height: 54, borderRadius: 27 },
    avatarVacio: { backgroundColor: tema.colores.acentoSuave, justifyContent: 'center', alignItems: 'center' },
    inicial: { fontSize: 24, fontWeight: '700', color: tema.colores.acento },
    contenido: { flex: 1 },
    lineaSup: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    nombre: { fontSize: 16, fontWeight: '600', color: tema.colores.textoPrincipal },
    hora: { fontSize: 12, color: tema.colores.textoSecundario, marginLeft: 8 },
    ultimo: { fontSize: 14, color: tema.colores.textoSecundario, marginTop: 3 },
  });
}