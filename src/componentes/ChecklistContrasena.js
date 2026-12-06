// =========================================================
// Checklist de contraseña — feedback visual, no validación
// Paleta IA: gris zinc → verde esmeralda
// =========================================================
import { useEffect, useRef } from 'react';
import { Animated, View, Text, StyleSheet } from 'react-native';

const REGLAS = [
  { clave: 'longitud',  texto: 'Mínimo 8 caracteres',  test: (v) => v.length >= 8 },
  { clave: 'mayuscula', texto: 'Una mayúscula',         test: (v) => /[A-Z]/.test(v) },
  { clave: 'minuscula', texto: 'Una minúscula',         test: (v) => /[a-z]/.test(v) },
  { clave: 'numero',    texto: 'Un número',             test: (v) => /[0-9]/.test(v) },
  { clave: 'simbolo',   texto: 'Un símbolo (!@#$…)',    test: (v) => /[^A-Za-z0-9]/.test(v) },
];

export default function ChecklistContrasena({ contrasena }) {
  return (
    <View style={estilo.contenedor}>
      {REGLAS.map((r) => (
        <Item key={r.clave} texto={r.texto} cumple={r.test(contrasena || '')} />
      ))}
    </View>
  );
}

function Item({ texto, cumple }) {
  const anim = useRef(new Animated.Value(cumple ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: cumple ? 1 : 0,
      duration: 220,
      useNativeDriver: false,
    }).start();
  }, [cumple, anim]);

  const color = anim.interpolate({
    inputRange: [0, 1],
    outputRange: ['#71717A', '#10B981'],
  });
  const fondo = anim.interpolate({
    inputRange: [0, 1],
    outputRange: ['rgba(113,113,122,0)', '#10B981'],
  });
  const borde = anim.interpolate({
    inputRange: [0, 1],
    outputRange: ['rgba(113,113,122,0.5)', '#10B981'],
  });

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 }}>
      <Animated.View style={{
        width: 16, height: 16, borderRadius: 8,
        borderWidth: 1.5, borderColor: borde,
        justifyContent: 'center', alignItems: 'center',
      }}>
        <Animated.View style={{
          position: 'absolute', width: 16, height: 16, borderRadius: 8,
          backgroundColor: fondo,
          justifyContent: 'center', alignItems: 'center',
        }}>
          <Text style={{ color: '#fff', fontSize: 10, fontWeight: '700' }}>✓</Text>
        </Animated.View>
      </Animated.View>
      <Animated.Text style={{ marginLeft: 8, fontSize: 12, color }}>
        {texto}
      </Animated.Text>
    </View>
  );
}

const estilo = StyleSheet.create({
  contenedor: {
    backgroundColor: 'rgba(139, 92, 246, 0.06)',
    padding: 12,
    borderRadius: 10,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.12)',
  },
});