// =========================================================
// Input moderno estilo IA (v0/Linear/ChatGPT).
// =========================================================
import { useState } from 'react';
import { View, TextInput, Text, StyleSheet } from 'react-native';
import { useTema } from '../contextos/ContextoTema';

export default function Campo({
  placeholder,
  value,
  onChangeText,
  error,
  secureTextEntry,
  keyboardType,
  autoCapitalize = 'sentences',
  autoCorrect = true,
  maxLength = 500,
  ...props
}) {
  const { tema } = useTema();
  const [enfocado, setEnfocado] = useState(false);

  return (
    <View style={{ marginBottom: tema.geometria.separacionCampos }}>
      <TextInput
        style={[
          estilo.input,
          {
            backgroundColor: tema.colores.inputFondo,
            color: tema.colores.textoPrincipal,
            borderColor: error
              ? tema.colores.error
              : enfocado
              ? tema.colores.inputBordeFocus
              : tema.colores.inputBorde,
            ...(enfocado && !error ? {
              shadowColor: tema.colores.primario,
              shadowOffset: { width: 0, height: 0 },
              shadowOpacity: 0.25,
              shadowRadius: 8,
              elevation: 3,
            } : {}),
          },
        ]}
        value={value}
        onChangeText={onChangeText}
        onFocus={() => setEnfocado(true)}
        onBlur={() => setEnfocado(false)}
        placeholder={placeholder}
        placeholderTextColor={tema.colores.textoSecundario}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        autoCorrect={autoCorrect}
        maxLength={maxLength}
        {...props}
      />
      {error ? (
        <Text style={estilo.error}>{error}</Text>
      ) : null}
    </View>
  );
}

const estilo = StyleSheet.create({
  input: {
    height: 52,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
    fontSize: 15,
  },
  error: {
    fontSize: 12,
    marginTop: 6,
    marginLeft: 4,
    color: '#F87171',
  },
});