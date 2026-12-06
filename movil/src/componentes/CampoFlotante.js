// =========================================================
// Input con etiqueta flotante
// ⚠️ CAMBIO: el fondo del input usa tema.colores.fondo (no tarjeta)
// para crear contraste contra la tarjeta blanca del login.
// =========================================================
import { useEffect, useRef, useState } from 'react';
import { Animated, TextInput, View, Text, StyleSheet } from 'react-native';
import { useTema } from '../contextos/ContextoTema';

export default function CampoFlotante({
  label,
  value,
  onChangeText,
  error,
  secureTextEntry,
  keyboardType,
  autoCapitalize = 'sentences',
  autoCorrect = true,
  maxLength,
  onFocus,
  onLayout,
  ...props
}) {
  const { tema } = useTema();
  const [enfocado, setEnfocado] = useState(false);
  const anim = useRef(new Animated.Value(0)).current;

  const activo = enfocado || (value && value.length > 0);

  useEffect(() => {
    Animated.timing(anim, {
      toValue: activo ? 1 : 0,
      duration: 180,
      useNativeDriver: false,
    }).start();
  }, [activo, anim]);

  const estilo = crearEstilos(tema);

  const top = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [15, -8],
  });
  const fontSize = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [15, 12],
  });
  const colorLabel = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [
      tema.colores.textoSecundario,
      error ? tema.colores.error : enfocado ? tema.colores.primario : tema.colores.textoSecundario,
    ],
  });

  return (
    <View style={estilo.contenedor} onLayout={onLayout}>
      <View
        style={[
          estilo.inputWrapper,
          {
            borderColor: error
              ? tema.colores.error
              : enfocado
              ? tema.colores.primario
              : tema.colores.inputBorde,
            borderWidth: enfocado ? 2 : 1,
          },
        ]}
      >
        <Animated.Text
          style={[estilo.label, { top, fontSize, color: colorLabel }]}
          pointerEvents="none"
        >
          {label}
        </Animated.Text>

        <TextInput
          style={estilo.input}
          value={value}
          onChangeText={onChangeText}
          onFocus={() => {
            setEnfocado(true);
            onFocus?.();
          }}
          onBlur={() => setEnfocado(false)}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={autoCorrect}
          maxLength={maxLength}
          placeholderTextColor="transparent"
          {...props}
        />
      </View>
      {error ? <Text style={estilo.error}>{error}</Text> : null}
    </View>
  );
}

function crearEstilos(tema) {
  return StyleSheet.create({
    contenedor: { marginBottom: 16 },
    inputWrapper: {
      height: 50,
      borderRadius: 10,
      backgroundColor: tema.colores.fondo, // ← antes tarjeta, ahora fondo
      justifyContent: 'center',
      paddingHorizontal: 14,
    },
    label: {
      position: 'absolute',
      left: 10,
      backgroundColor: tema.colores.fondo, // ← igual al input
      paddingHorizontal: 6,
      fontWeight: '400',
      zIndex: 1,
    },
    input: {
      fontSize: 15,
      color: tema.colores.textoPrincipal,
      padding: 0,
      margin: 0,
      height: '100%',
    },
    error: {
      color: tema.colores.error,
      fontSize: 12,
      marginTop: 4,
      marginLeft: 4,
    },
  });
}