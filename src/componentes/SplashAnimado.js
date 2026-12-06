import { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, Image } from 'react-native';
import { useTema } from '../contextos/ContextoTema';

export default function SplashAnimado({ onFinish }) {
  const { tema } = useTema();
  const scale = useRef(new Animated.Value(0.8)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Animación de entrada (crece y aparece)
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, friction: 4, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 1, duration: 800, useNativeDriver: true })
    ]).start();

    // Temporizador de 3.5 segundos antes de quitar el splash
    const timer = setTimeout(() => {
      Animated.timing(opacity, { toValue: 0, duration: 500, useNativeDriver: true }).start(() => {
        if (onFinish) onFinish();
      });
    }, 3500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={[estilos.contenedor, { backgroundColor: tema.colores.fondo }]}>
      <Animated.View style={{ transform: [{ scale }], opacity }}>
        {/* 🔥 AQUÍ PONES TU LOGO */}
        <Image 
          source={require('../../assets/icon.png')} 
          style={{ width: 150, height: 150, borderRadius: 30 }} 
          resizeMode="contain" 
        />
      </Animated.View>
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});