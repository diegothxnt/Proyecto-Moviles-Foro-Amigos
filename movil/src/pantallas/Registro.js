import { useState } from 'react';
import { View, Text, TouchableOpacity, Image, Alert, Keyboard, StyleSheet } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useAutenticacion } from '../contextos/ContextoAutenticacion';
import { useTema } from '../contextos/ContextoTema';
import Campo from '../componentes/Campo';
import BotonGradiente from '../componentes/BotonGradiente';
import ChecklistContrasena from '../componentes/ChecklistContrasena';

export default function Registro({ onIrALogin }) {
  const { tema } = useTema();
  const { registrar } = useAutenticacion();
  const [form, setForm] = useState({ nombre: '', nombreUsuario: '', correo: '', contrasena: '', edad: '' });
  const [foto, setFoto] = useState(null);
  const [errores, setErrores] = useState({});
  const [errorGeneral, setErrorGeneral] = useState('');
  const [enviando, setEnviando] = useState(false);

  const elegirFoto = async () => {
    const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permiso.granted) return Alert.alert('Permiso requerido');
    const resultado = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.7 });
    if (!resultado.canceled) setFoto(resultado.assets[0]);
  };

  const enviar = async () => {
    Keyboard.dismiss(); setEnviando(true); setErrores({}); setErrorGeneral('');
    try {
      const formData = new FormData();
      formData.append('nombre', form.nombre.trim());
      formData.append('nombreUsuario', form.nombreUsuario.trim().toLowerCase());
      formData.append('correo', form.correo.trim());
      formData.append('contrasena', form.contrasena);
      if (form.edad) formData.append('edad', form.edad);
      if (foto) formData.append('fotoPerfil', { uri: foto.uri, name: foto.uri.split('/').pop(), type: 'image/jpeg' });
      await registrar(formData);
    } catch (e) {
      const mapa = {}; (e.error?.detalles || []).forEach((d) => { mapa[d.campo] = d.mensaje; }); setErrores(mapa);
      if (!e.error?.detalles?.length) setErrorGeneral(e.error?.mensaje || 'Error al registrarse');
    } finally { setEnviando(false); }
  };

  return (
    <View>
      <TouchableOpacity onPress={elegirFoto} style={estilos.avatarBtn}>
        {foto ? <Image source={{ uri: foto.uri }} style={estilos.avatar} /> : (
          <View style={[estilos.avatar, { backgroundColor: tema.colores.primarioSuave, borderColor: tema.colores.primario }]}>
            <Text style={[estilos.avatarInicial, { color: tema.colores.primario }]}>{(form.nombre || '?').charAt(0).toUpperCase()}</Text>
            <Text style={[estilos.avatarAyuda, { color: tema.colores.primario }]}>Añadir foto</Text>
          </View>
        )}
      </TouchableOpacity>

      <Campo placeholder="Nombre completo" value={form.nombre} onChangeText={(v) => setForm({ ...form, nombre: v.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑ\s]/g, '') })} maxLength={40} error={errores.nombre} />
      <Campo placeholder="Nombre de usuario" value={form.nombreUsuario} onChangeText={(v) => setForm({ ...form, nombreUsuario: v.toLowerCase().replace(/[^a-z0-9_.]/g, '') })} autoCapitalize="none" autoCorrect={false} maxLength={30} error={errores.nombreUsuario} />
      <Campo placeholder="Correo electrónico" value={form.correo} onChangeText={(v) => setForm({ ...form, correo: v.replace(/\s/g, '') })} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} maxLength={100} error={errores.correo} />
      <Campo placeholder="Contraseña" value={form.contrasena} onChangeText={(v) => setForm({ ...form, contrasena: v })} secureTextEntry maxLength={100} error={errores.contrasena} />

      <ChecklistContrasena contrasena={form.contrasena} />

      <Campo placeholder="Edad (opcional)" value={form.edad} onChangeText={(v) => setForm({ ...form, edad: v.replace(/[^0-9]/g, '') })} keyboardType="numeric" maxLength={3} error={errores.edad} />

      {errorGeneral ? (<View style={{ backgroundColor: tema.colores.errorFondo, padding: 10, borderRadius: 8, marginBottom: 10 }}><Text style={{ color: tema.colores.errorTexto, fontSize: 13 }}>{errorGeneral}</Text></View>) : null}

      <BotonGradiente titulo="Crear cuenta" onPress={enviar} cargando={enviando} />

      <TouchableOpacity onPress={onIrALogin} style={{ alignItems: 'center', marginTop: 16 }}>
        <Text style={{ color: tema.colores.textoSecundario, fontSize: 13 }}>¿Ya tienes cuenta? <Text style={{ color: tema.colores.primario, fontWeight: '700' }}>Inicia sesión</Text></Text>
      </TouchableOpacity>
    </View>
  );
}

const estilos = StyleSheet.create({
  avatarBtn: { alignSelf: 'center', marginBottom: 16 },
  avatar: { width: 80, height: 80, borderRadius: 40, justifyContent: 'center', alignItems: 'center', borderWidth: 2 },
  avatarInicial: { fontSize: 30, fontWeight: '800' },
  avatarAyuda: { fontSize: 10, marginTop: 1, fontWeight: '600' },
});