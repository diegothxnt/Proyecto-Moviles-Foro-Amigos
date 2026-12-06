// =========================================================
// Botón con gradiente violeta → indigo (estilo IA).
// Feedback de opacidad al presionar.
// =========================================================
import { Pressable, Text, ActivityIndicator, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTema } from '../contextos/ContextoTema';

export default function BotonGradiente({
  titulo,
  onPress,
  cargando = false,
  deshabilitado = false,
}) {
  const { tema } = useTema();

  return (
    <Pressable
      onPress={onPress}
      disabled={cargando || deshabilitado}
      style={{ marginTop: 8 }}
    >
      {({ pressed }) => (
        <View style={{ opacity: pressed || cargando || deshabilitado ? 0.85 : 1 }}>
          <LinearGradient
            colors={[tema.colores.gradienteBotonInicio, tema.colores.gradienteBotonFin]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={{
              height: 52,
              borderRadius: 12,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            {cargando ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={{ color: '#FFFFFF', fontSize: 15, fontWeight: '600', letterSpacing: 0.3 }}>
                {titulo}
              </Text>
            )}
          </LinearGradient>
        </View>
      )}
    </Pressable>
  );
}