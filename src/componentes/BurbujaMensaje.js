import { memo } from 'react';
import { View, Text, StyleSheet, Image, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons'; // 🔥 Para iconos
import { useTema } from '../contextos/ContextoTema';
import { formatearHora } from '../utilidades/formatoFecha';

function BurbujaMensaje({ mensaje, esMio, esSiguienteMismoEmisor, esAnteriorMismoEmisor, onPressImagen }) {
  const { tema } = useTema();
  const estilo = crearEstilos(tema);

  const mostrarCola = !esAnteriorMismoEmisor;
  const margenSuperior = esAnteriorMismoEmisor ? 2 : 8;

  const radios = esMio
    ? { borderTopLeftRadius: 16, borderTopRightRadius: mostrarCola ? 16 : 4, borderBottomLeftRadius: 16, borderBottomRightRadius: mostrarCola ? 4 : 16 }
    : { borderTopLeftRadius: mostrarCola ? 16 : 4, borderTopRightRadius: 16, borderBottomLeftRadius: mostrarCola ? 4 : 16, borderBottomRightRadius: 16 };

  const colorFondo = esMio ? tema.colores.burbujaSaliente : tema.colores.burbujaEntrante;
  const colorTexto = esMio ? '#FFF' : tema.colores.textoPrincipal; // Ajuste visual para fondos oscuros
  const tienePieDeFoto = mensaje.tipo === 'imagen' && mensaje.contenido;

  return (
    <View style={[estilo.fila, { justifyContent: esMio ? 'flex-end' : 'flex-start', marginTop: margenSuperior }]}>
      <View style={[estilo.burbuja, radios, { backgroundColor: colorFondo }]}>
        {mensaje.tipo === 'imagen' && mensaje.imagenCompletaUrl ? (
          <>
            <Pressable onPress={() => onPressImagen?.(mensaje.imagenCompletaUrl)}>
              <Image source={{ uri: mensaje.imagenCompletaUrl }} style={estilo.imagen} resizeMode="cover" />
            </Pressable>
            {/* 🔥 FIX: Mostrar el texto si es una imagen con comentario */}
            {tienePieDeFoto && (
              <Text style={[estilo.texto, { color: colorTexto, marginTop: 6 }]}>{mensaje.contenido}</Text>
            )}
          </>
        ) : (
          <Text style={[estilo.texto, { color: colorTexto }]}>{mensaje.contenido}</Text>
        )}

        {/* Hora + Estado de envío */}
        <View style={estilo.horaFlotante}>
          <Text style={[estilo.hora, { color: esMio ? tema.colores.textoSecundarioSaliente : tema.colores.textoSecundario }]}>
            {formatearHora(mensaje.createdAt)}
          </Text>
          {/* 🔥 FIX: Iconos de estado */}
          {esMio && (
            <View style={{ marginLeft: 4 }}>
               {mensaje.estado === 'enviando' || mensaje.estado === 'pendiente' ? (
                 <Ionicons name="time-outline" size={12} color={tema.colores.textoSecundarioSaliente} />
               ) : mensaje.estado === 'error' ? (
                 <Ionicons name="alert-circle" size={12} color={tema.colores.error} />
               ) : (
                 <Ionicons name="checkmark-done" size={14} color={tema.colores.acento} />
               )}
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

export default memo(BurbujaMensaje, (prev, next) => prev.mensaje._id === next.mensaje._id && prev.mensaje.estado === next.mensaje.estado && prev.esSiguienteMismoEmisor === next.esSiguienteMismoEmisor && prev.esAnteriorMismoEmisor === next.esAnteriorMismoEmisor);

function crearEstilos(tema) {
  return StyleSheet.create({
    fila: { flexDirection: 'row', paddingHorizontal: 8 },
    burbuja: { maxWidth: '85%', paddingTop: 8, paddingBottom: 6, paddingLeft: 12, paddingRight: 12, minWidth: 80 },
    texto: { fontSize: 15, lineHeight: 20 },
    imagen: { width: 240, height: 240, borderRadius: 10, marginBottom: 4 },
    horaFlotante: { alignItems: 'center', flexDirection: 'row', justifyContent: 'flex-end', marginTop: 2 },
    hora: { fontSize: 11, lineHeight: 13, marginRight: 2 },
  });
}