// =========================================================
// AuthDeslizante — slide horizontal estilo slide-controls
// =========================================================
import { useRef, useState } from 'react';
import {
  View,
  Text,
  Animated,
  Easing,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTema } from '../contextos/ContextoTema';
import InicioSesion from '../pantallas/InicioSesion';
import Registro from '../pantallas/Registro';

export default function AuthDeslizante() {
  const { tema } = useTema();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();

  const [panel, setPanel] = useState('login');
  const anim = useRef(new Animated.Value(0)).current;

  const CARD_W = Math.min(width - 40, 400);
  const CARD_H = Math.min(height * 0.82, 620);
  
  // 🔥 FIX: Ancho interno exacto (descontando los 24px de padding a cada lado)
  const ANCHO_INTERNO = CARD_W - 48;

  const irA = (destino) => {
    if (destino === panel) return;
    setPanel(destino);
    Animated.timing(anim, {
      toValue: destino === 'signup' ? 1 : 0,
      duration: 600,
      easing: Easing.bezier(0.68, -0.55, 0.265, 1.55),
      useNativeDriver: true,
    }).start();
  };

  // 🔥 FIX: Desplazar por el ancho interno, no por CARD_W completo
  const translateX = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -ANCHO_INTERNO],
  });

  // 🔥 FIX: El slider también usa el ancho interno
  const sliderX = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, ANCHO_INTERNO / 2 - 2],
  });

  const colorLogin = anim.interpolate({
    inputRange: [0, 1],
    outputRange: ['#FFFFFF', tema.colores.textoSecundario],
  });
  const colorSignup = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [tema.colores.textoSecundario, '#FFFFFF'],
  });

  return (
    <LinearGradient
      colors={[
        tema.colores.gradienteInicio,
        tema.colores.gradienteMedio,
        tema.colores.gradienteFin,
      ]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ flex: 1 }}
    >
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: 'center',
          alignItems: 'center',
          paddingTop: insets.top + 20,
          paddingBottom: Math.max(insets.bottom, 20) + 20,
          paddingHorizontal: 20,
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        automaticallyAdjustKeyboardInsets={Platform.OS === 'ios'}
      >
        <View
          style={{
            width: CARD_W,
            backgroundColor: tema.colores.tarjeta,
            borderRadius: 20,
            borderWidth: 1,
            borderColor: tema.colores.tarjetaBorder,
            padding: 24,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 20 },
            shadowOpacity: 0.4,
            shadowRadius: 30,
            elevation: 20,
          }}
        >
          {/* TÍTULOS ANIMADOS */}
          <View
            style={{
              overflow: 'hidden',
              width: ANCHO_INTERNO,
              marginBottom: 24,
            }}
          >
            <Animated.View
              style={{
                flexDirection: 'row',
                width: ANCHO_INTERNO * 2,
                transform: [{ translateX }],
              }}
            >
              <View style={{ width: ANCHO_INTERNO }}>
                <Text
                  style={[
                    estilos.titulo,
                    { color: tema.colores.textoPrincipal },
                  ]}
                >
                  Iniciar sesión
                </Text>
              </View>
              <View style={{ width: ANCHO_INTERNO }}>
                <Text
                  style={[
                    estilos.titulo,
                    { color: tema.colores.textoPrincipal },
                  ]}
                >
                  Crear cuenta
                </Text>
              </View>
            </Animated.View>
          </View>

          {/* TOGGLE CON SLIDER */}
          <View
            style={{
              flexDirection: 'row',
              height: 48,
              borderRadius: 14,
              borderWidth: 1,
              borderColor: tema.colores.borde,
              overflow: 'hidden',
              position: 'relative',
              marginBottom: 20,
            }}
          >
            <Animated.View
              style={{
                position: 'absolute',
                top: 0,
                left: 2,
                height: 46,
                width: ANCHO_INTERNO / 2 - 2, // 🔥 FIX
                transform: [{ translateX: sliderX }],
                borderRadius: 12,
                overflow: 'hidden',
              }}
            >
              <LinearGradient
                colors={[
                  tema.colores.gradienteBotonInicio,
                  tema.colores.gradienteBotonFin,
                ]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={{ flex: 1 }}
              />
            </Animated.View>

            <Pressable
              onPress={() => irA('login')}
              style={{
                flex: 1,
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <Animated.Text
                style={{ fontSize: 14, fontWeight: '700', color: colorLogin }}
              >
                Login
              </Animated.Text>
            </Pressable>

            <Pressable
              onPress={() => irA('signup')}
              style={{
                flex: 1,
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <Animated.Text
                style={{ fontSize: 14, fontWeight: '700', color: colorSignup }}
              >
                Registro
              </Animated.Text>
            </Pressable>
          </View>

          {/* FORMULARIOS QUE SE DESLIZAN */}
          <View
            style={{
              overflow: 'hidden',
              width: ANCHO_INTERNO,
              height: CARD_H - 200,
            }}
          >
            <Animated.View
              style={{
                flexDirection: 'row',
                width: ANCHO_INTERNO * 2,
                height: CARD_H - 200,
                transform: [{ translateX }],
              }}
            >
              <ScrollView
                style={{ width: ANCHO_INTERNO, height: CARD_H - 200 }}
                contentContainerStyle={{ paddingBottom: 16 }}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
              >
                <InicioSesion onIrARegistro={() => irA('signup')} />
              </ScrollView>

              <ScrollView
                style={{ width: ANCHO_INTERNO, height: CARD_H - 200 }}
                contentContainerStyle={{ paddingBottom: 16 }}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
              >
                <Registro onIrALogin={() => irA('login')} />
              </ScrollView>
            </Animated.View>
          </View>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const estilos = StyleSheet.create({
  titulo: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.5,
    textAlign: 'center',
  },
});