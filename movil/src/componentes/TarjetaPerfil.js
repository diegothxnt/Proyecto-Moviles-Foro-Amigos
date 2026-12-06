// =========================================================
// Tarjeta de perfil con swipe.
// - Foto grande (o gradiente + inicial si no hay foto)
// - Overlay degradado inferior con nombre/ciudad
// - Badges ME GUSTA / PASO al arrastrar
// - Botones con iconos (close, heart)
// =========================================================
import { useRef } from 'react';
import {
  View, Text, StyleSheet, Image, Animated, PanResponder,
  Dimensions, TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTema } from '../contextos/ContextoTema';

const { width: ANCHO_PANTALLA } = Dimensions.get('window');
const UMBRAL_SWIPE = ANCHO_PANTALLA * 0.25;

export default function TarjetaPerfil({ usuario, onAceptar, onRechazar }) {
  const { tema } = useTema();
  const posicion = useRef(new Animated.ValueXY()).current;

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) =>
        Math.abs(g.dx) > 10 || Math.abs(g.dy) > 10,
      onPanResponderMove: (_, g) => posicion.setValue({ x: g.dx, y: g.dy }),
      onPanResponderRelease: (_, g) => {
        if (g.dx > UMBRAL_SWIPE) {
          Animated.timing(posicion, {
            toValue: { x: ANCHO_PANTALLA + 200, y: g.dy },
            duration: 250,
            useNativeDriver: false,
          }).start(() => onAceptar?.());
        } else if (g.dx < -UMBRAL_SWIPE) {
          Animated.timing(posicion, {
            toValue: { x: -ANCHO_PANTALLA - 200, y: g.dy },
            duration: 250,
            useNativeDriver: false,
          }).start(() => onRechazar?.());
        } else {
          Animated.spring(posicion, {
            toValue: { x: 0, y: 0 },
            friction: 5,
            useNativeDriver: false,
          }).start();
        }
      },
    })
  ).current;

  const rotacion = posicion.x.interpolate({
    inputRange: [-ANCHO_PANTALLA, 0, ANCHO_PANTALLA],
    outputRange: ['-18deg', '0deg', '18deg'],
  });

  const opacidadAceptar = posicion.x.interpolate({
    inputRange: [0, UMBRAL_SWIPE],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  const opacidadRechazar = posicion.x.interpolate({
    inputRange: [-UMBRAL_SWIPE, 0],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  const estilo = crearEstilos(tema);
  const tieneFoto = !!usuario.fotoPerfilUrl;

  return (
    <View style={estilo.contenedor}>
      <Animated.View
        style={[
          estilo.tarjeta,
          {
            transform: [
              { translateX: posicion.x },
              { translateY: posicion.y },
              { rotate: rotacion },
            ],
          },
        ]}
        {...panResponder.panHandlers}
      >
        {/* ═══ FOTO / INICIAL ═══ */}
        <View style={estilo.fotoContenedor}>
          {tieneFoto ? (
            <Image
              source={{ uri: usuario.fotoPerfilUrl }}
              style={estilo.foto}
              resizeMode="cover"
            />
          ) : (
            <LinearGradient
              colors={[tema.colores.primario, tema.colores.gradienteBotonFin]}
              style={estilo.fotoVacia}
            >
              <Text style={estilo.inicialGrande}>
                {(usuario.nombre || '?').charAt(0).toUpperCase()}
              </Text>
              <Text style={estilo.inicialSub}>Sin foto de perfil</Text>
            </LinearGradient>
          )}

          {/* Badges ME GUSTA / PASO */}
          <Animated.View style={[estilo.badgeAceptar, { opacity: opacidadAceptar }]}>
            <Text style={estilo.badgeAceptarTexto}>ME GUSTA</Text>
          </Animated.View>
          <Animated.View style={[estilo.badgeRechazar, { opacity: opacidadRechazar }]}>
            <Text style={estilo.badgeRechazarTexto}>PASO</Text>
          </Animated.View>

          {/* Overlay degradado inferior */}
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.85)']}
            style={estilo.overlayGradiente}
          >
            <Text style={estilo.nombreFoto} numberOfLines={1}>
              {usuario.nombre}
              {usuario.edad ? `, ${usuario.edad}` : ''}
            </Text>
            <Text style={estilo.subtituloFoto} numberOfLines={1}>
              @{usuario.nombreUsuario}
              {usuario.ciudad ? ` · ${usuario.ciudad}` : ''}
            </Text>
          </LinearGradient>
        </View>

        {/* ═══ INFO EXTRA DEBAJO ═══ */}
        <View style={estilo.infoExtra}>
          {usuario.biografia ? (
            <Text style={estilo.bio} numberOfLines={2}>
              {usuario.biografia}
            </Text>
          ) : null}

          {usuario.intereses?.length > 0 && (
            <View style={estilo.chips}>
              {usuario.intereses.slice(0, 4).map((i, idx) => (
                <View key={idx} style={estilo.chip}>
                  <Text style={estilo.chipTexto}>{i}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </Animated.View>

      {/* Botones inferiores con iconos */}
      <View style={estilo.acciones}>
        <TouchableOpacity
          style={[estilo.botonAccion, estilo.botonRechazar]}
          onPress={() => {
            Animated.timing(posicion, {
              toValue: { x: -ANCHO_PANTALLA - 200, y: 0 },
              duration: 250,
              useNativeDriver: false,
            }).start(() => onRechazar?.());
          }}
        >
          <Ionicons name="close" size={30} color={tema.colores.error} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[estilo.botonAccion, estilo.botonAceptar]}
          onPress={() => {
            Animated.timing(posicion, {
              toValue: { x: ANCHO_PANTALLA + 200, y: 0 },
              duration: 250,
              useNativeDriver: false,
            }).start(() => onAceptar?.());
          }}
        >
          <Ionicons name="heart" size={28} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

function crearEstilos(tema) {
  return StyleSheet.create({
    contenedor: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    tarjeta: {
      width: ANCHO_PANTALLA * 0.9,
      height: ANCHO_PANTALLA * 1.35,
      backgroundColor: tema.colores.tarjeta,
      borderRadius: 24,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: tema.colores.tarjetaBorder,
      shadowColor: '#000',
      shadowOpacity: 0.4,
      shadowRadius: 20,
      shadowOffset: { width: 0, height: 10 },
      elevation: 12,
    },
    fotoContenedor: { flex: 1, position: 'relative' },
    foto: { width: '100%', height: '100%' },
    fotoVacia: {
      width: '100%',
      height: '100%',
      justifyContent: 'center',
      alignItems: 'center',
    },
    inicialGrande: {
      fontSize: 120,
      fontWeight: '900',
      color: 'rgba(255,255,255,0.9)',
    },
    inicialSub: {
      color: 'rgba(255,255,255,0.7)',
      fontSize: 13,
      marginTop: 8,
      fontWeight: '600',
    },
    overlayGradiente: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      padding: 20,
      paddingTop: 60,
    },
    nombreFoto: {
      color: '#FFFFFF',
      fontSize: 26,
      fontWeight: '800',
      letterSpacing: -0.5,
    },
    subtituloFoto: {
      color: 'rgba(255,255,255,0.9)',
      fontSize: 14,
      marginTop: 4,
      fontWeight: '500',
    },
    badgeAceptar: {
      position: 'absolute',
      top: 24,
      left: 20,
      borderWidth: 4,
      borderColor: tema.colores.exito,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 8,
      transform: [{ rotate: '-18deg' }],
      backgroundColor: 'rgba(16, 185, 129, 0.15)',
    },
    badgeAceptarTexto: {
      color: tema.colores.exito,
      fontSize: 22,
      fontWeight: '900',
      letterSpacing: 1,
    },
    badgeRechazar: {
      position: 'absolute',
      top: 24,
      right: 20,
      borderWidth: 4,
      borderColor: tema.colores.error,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 8,
      transform: [{ rotate: '18deg' }],
      backgroundColor: 'rgba(248, 113, 113, 0.15)',
    },
    badgeRechazarTexto: {
      color: tema.colores.error,
      fontSize: 22,
      fontWeight: '900',
      letterSpacing: 1,
    },
    infoExtra: {
      padding: 16,
      backgroundColor: tema.colores.tarjeta,
      minHeight: 70,
    },
    bio: {
      color: tema.colores.textoPrincipal,
      fontSize: 13,
      lineHeight: 18,
      marginBottom: 8,
    },
    chips: { flexDirection: 'row', flexWrap: 'wrap' },
    chip: {
      backgroundColor: tema.colores.primarioSuave,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 12,
      marginRight: 6,
      marginBottom: 6,
    },
    chipTexto: {
      fontSize: 11,
      color: tema.colores.primario,
      fontWeight: '700',
    },
    acciones: {
      flexDirection: 'row',
      justifyContent: 'space-evenly',
      width: '60%',
      marginTop: 20,
    },
    botonAccion: {
      width: 64,
      height: 64,
      borderRadius: 32,
      justifyContent: 'center',
      alignItems: 'center',
      shadowColor: '#000',
      shadowOpacity: 0.3,
      shadowRadius: 10,
      elevation: 6,
    },
    botonRechazar: {
      backgroundColor: tema.colores.tarjeta,
      borderWidth: 2,
      borderColor: tema.colores.error,
    },
    botonAceptar: {
      backgroundColor: tema.colores.primario,
    },
  });
}