import { useState, useEffect } from 'react'; // 🔥 FIX: Importado useEffect
import { View, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Text, Keyboard } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTema } from '../contextos/ContextoTema';

export default function BarraEntrada({ onEnviar, onAdjuntar, enviando }) {
  const { tema } = useTema();
  const insets = useSafeAreaInsets();
  const [texto, setTexto] = useState('');
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', () => setKeyboardVisible(true));
    const hideSub = Keyboard.addListener('keyboardDidHide', () => setKeyboardVisible(false));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const estilo = crearEstilos(tema, insets, keyboardVisible);

  const enviar = () => {
    if (!texto.trim() || enviando) return;
    onEnviar?.(texto.trim());
    setTexto('');
  };

  const hayTexto = texto.trim().length > 0;
  const cercaDelLimite = texto.length > 900;

  return (
    <View style={estilo.contenedor}>
      <TouchableOpacity style={estilo.botonAdjuntar} onPress={onAdjuntar} disabled={enviando}>
        <Ionicons name="attach" size={24} color={tema.colores.primario} />
      </TouchableOpacity>

      <View style={{ flex: 1, position: 'relative' }}>
        <TextInput
          style={estilo.input}
          value={texto}
          onChangeText={setTexto}
          placeholder="Mensaje"
          placeholderTextColor={tema.colores.textoSecundario}
          multiline
          maxLength={1000}
        />
        {cercaDelLimite && (
          <Text style={{ position: 'absolute', bottom: -18, right: 10, fontSize: 10, color: tema.colores.error }}>
            {texto.length}/1000
          </Text>
        )}
      </View>

      <TouchableOpacity style={[estilo.botonEnviar, !hayTexto && estilo.botonEnviarInactivo]} onPress={hayTexto ? enviar : undefined} disabled={!hayTexto || enviando}>
        {enviando ? <ActivityIndicator color="#fff" size="small" /> : <Ionicons name="send" size={20} color="#fff" />}
      </TouchableOpacity>
    </View>
  );
}

function crearEstilos(tema, insets, keyboardVisible) {
  return StyleSheet.create({
    contenedor: { 
      flexDirection: 'row', 
      alignItems: 'flex-end', 
      paddingHorizontal: 8, 
      paddingTop: 6, 
      paddingBottom: keyboardVisible ? 6 : Math.max(insets.bottom, 10), 
      backgroundColor: tema.colores.tarjeta, 
      borderTopWidth: StyleSheet.hairlineWidth, 
      borderTopColor: tema.colores.borde 
    },
    botonAdjuntar: { width: 40, height: 48, justifyContent: 'center', alignItems: 'center' },
    input: { minHeight: 48, maxHeight: 120, borderRadius: 24, backgroundColor: tema.colores.inputFondo, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 14, fontSize: 15, color: tema.colores.textoPrincipal, borderWidth: 1, borderColor: tema.colores.inputBorde },
    botonEnviar: { width: 48, height: 48, borderRadius: 24, backgroundColor: tema.colores.primario, justifyContent: 'center', alignItems: 'center', marginLeft: 6, marginBottom: 2 },
    botonEnviarInactivo: { backgroundColor: tema.colores.borde },
  });
}