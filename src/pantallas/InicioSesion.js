// =========================================================
// Login — formulario plano (wrapper en AuthDeslizante)
// =========================================================
import { useState } from 'react';
import { View, Text, TouchableOpacity, Keyboard } from 'react-native';
import { useAutenticacion } from '../contextos/ContextoAutenticacion';
import { useTema } from '../contextos/ContextoTema';
import Campo from '../componentes/Campo';
import BotonGradiente from '../componentes/BotonGradiente';

export default function InicioSesion({ onIrARegistro }) {
  const { tema } = useTema();
  const { iniciarSesion } = useAutenticacion();
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [errores, setErrores] = useState({});
  const [errorGeneral, setErrorGeneral] = useState('');
  const [enviando, setEnviando] = useState(false);

  const enviar = async () => {
    Keyboard.dismiss();
    setEnviando(true);
    setErrores({});
    setErrorGeneral('');
    try {
      await iniciarSesion(correo.trim(), contrasena);
    } catch (e) {
      const mapa = {};
      (e.error?.detalles || []).forEach((d) => {
        mapa[d.campo] = d.mensaje;
      });
      setErrores(mapa);
      if (!e.error?.detalles?.length) {
        setErrorGeneral(e.error?.mensaje || 'Error al iniciar sesión');
      }
    } finally {
      setEnviando(false);
    }
  };

  return (
    <View>
      <Campo
        placeholder="Correo electrónico"
        value={correo}
        onChangeText={(v) => setCorreo(v.replace(/\s/g, ''))}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        maxLength={100}
        error={errores.correo}
      />
      <Campo
        placeholder="Contraseña"
        value={contrasena}
        onChangeText={setContrasena}
        secureTextEntry
        maxLength={100}
        error={errores.contrasena}
      />

      {errorGeneral ? (
        <View
          style={{
            backgroundColor: tema.colores.errorFondo,
            padding: 10,
            borderRadius: 8,
            marginBottom: 10,
          }}
        >
          <Text style={{ color: tema.colores.errorTexto, fontSize: 13 }}>
            {errorGeneral}
          </Text>
        </View>
      ) : null}

      <BotonGradiente titulo="Entrar" onPress={enviar} cargando={enviando} />

      <TouchableOpacity
        onPress={onIrARegistro}
        style={{ alignItems: 'center', marginTop: 16 }}
      >
        <Text style={{ color: tema.colores.textoSecundario, fontSize: 13 }}>
          ¿No eres miembro?{' '}
          <Text style={{ color: tema.colores.primario, fontWeight: '700' }}>
            Regístrate
          </Text>
        </Text>
      </TouchableOpacity>
    </View>
  );
}