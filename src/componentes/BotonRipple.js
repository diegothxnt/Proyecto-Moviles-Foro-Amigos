// =========================================================
// Botón principal con efecto ripple
// - Ripple circular expandiéndose desde el toque
// - Color de acento oficial del design system
// - Altura 50, radio 10, tipografía 500
// =========================================================
import { useRef } from 'react';
import {
  Animated,
  Pressable,
  Text,
  StyleSheet,
  ActivityIndicator,
  View,
} from 'react-native';
import { useTema } from '../contextos/ContextoTema';

export default function BotonRipple({
  titulo,
  onPress,
  cargando = false,
  deshabilitado = false,
}) {
  const { tema } = useTema();
  const escala = useRef(new Animated.Value(0)).current;
  const opacidad = useRef(new Animated.Value(1)).current;

  const estilo = crearEstilos(tema);

  const alPresionar = (evento) => {
    // Reiniciar animación
    escala.setValue(0);
    opacidad.setValue(0.35);
    Animated.parallel([
      Animated.timing(escala, {
        toValue: 1,
        duration: 450,
        useNativeDriver: true,
      }),
      Animated.timing(opacidad, {
        toValue: 0,
        duration: 450,
        useNativeDriver: true,
      }),
    ]).start();
    onPress?.(evento);
  };

  const deshabilitadoFinal = deshabilitado || cargando;

  return (
    <Pressable
      style={[
        estilo.boton,
        deshabilitadoFinal && estilo.botonDeshabilitado,
      ]}
      onPress={alPresionar}
      disabled={deshabilitadoFinal}
      android_ripple={{ color: 'rgba(255,255,255,0.2)' }}
    >
      <Animated.View
        style={[
          estilo.ripple,
          {
            opacity: opacidad,
            transform: [{ scale: escala.interpolate({
              inputRange: [0, 1],
              outputRange: [0, 25],
            }) }],
          },
        ]}
        pointerEvents="none"
      />
      <View style={estilo.contenido}>
        {cargando ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={estilo.texto}>{titulo}</Text>
        )}
      </View>
    </Pressable>
  );
}

function crearEstilos(tema) {
  return StyleSheet.create({
    boton: {
      height: tema.geometria.alturaBoton,
      borderRadius: tema.geometria.radioBoton,
      backgroundColor: tema.colores.primario,
      overflow: 'hidden',
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 8,
    },
    botonDeshabilitado: { opacity: 0.5 },
    contenido: { zIndex: 2 },
    texto: {
      color: '#FFFFFF',
      fontSize: 15,
      fontWeight: '500',
    },
    ripple: {
      position: 'absolute',
      width: 20,
      height: 20,
      borderRadius: 10,
      backgroundColor: '#FFFFFF',
      top: '50%',
      left: '50%',
      marginTop: -10,
      marginLeft: -10,
    },
  });
}