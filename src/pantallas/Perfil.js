import { useEffect, useState, useCallback } from 'react';
import { View, Text, TextInput, StyleSheet, Image, TouchableOpacity, ScrollView, ActivityIndicator, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { api } from '../servicios/api';
import { useAutenticacion } from '../contextos/ContextoAutenticacion';
import { useTema } from '../contextos/ContextoTema';

const GENEROS = [ { val: 'masculino', label: 'Masculino' }, { val: 'femenino', label: 'Femenino' }, { val: 'otro', label: 'Otro' }, { val: 'prefiero_no_decir', label: 'Prefiero no decir' } ];

export default function Perfil() {
  const { tema } = useTema();
  const { actualizarUsuario, cerrarSesion } = useAutenticacion();
  const [cargando, setCargando] = useState(true);
  const [editando, setEditando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [subiendoFoto, setSubiendoFoto] = useState(false);
  const [errores, setErrores] = useState({});
  const [perfil, setPerfil] = useState(null);
  const [form, setForm] = useState({ nombre: '', biografia: '', ciudad: '', edad: '', intereses: '', genero: 'prefiero_no_decir' });

  const estilo = crearEstilos(tema);

  const cargarPerfil = useCallback(async () => {
    try {
      const { data } = await api.get('/usuarios/yo');
      const p = data.datos;
      setPerfil(p);
      await actualizarUsuario(p);
      if (!editando) setForm({ nombre: p.nombre || '', biografia: p.biografia || '', ciudad: p.ciudad || '', edad: p.edad ? String(p.edad) : '', intereses: (p.intereses || []).join(', '), genero: p.genero || 'prefiero_no_decir' });
      setErrores({});
    } catch (e) {
      if (e.error?.codigo === 'NO_AUTENTICADO' || e?.response?.status === 401) return;
      Alert.alert('Error', e.error?.mensaje || 'No se pudo cargar tu perfil');
    } finally { setCargando(false); }
  }, [actualizarUsuario, editando]);

  useFocusEffect(useCallback(() => { cargarPerfil(); }, [cargarPerfil]));

  const cambiarFoto = async () => {
    const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permiso.granted) return Alert.alert('Permiso requerido');
    const resultado = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.7 });
    if (resultado.canceled) return;
    setSubiendoFoto(true);
    try {
      const formData = new FormData();
      formData.append('fotoPerfil', { uri: resultado.assets[0].uri, name: 'foto.jpg', type: 'image/jpeg' });
      const { data } = await api.put('/usuarios/yo/foto', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      setPerfil(data.datos); await actualizarUsuario(data.datos);
    } catch (e) { Alert.alert('Error', e.error?.mensaje || 'No se pudo subir la foto'); } finally { setSubiendoFoto(false); }
  };

  const guardar = async () => {
    setGuardando(true); setErrores({});
    try {
      const interesesArr = form.intereses.split(',').map((s) => s.trim()).filter((s) => s.length > 0);
      if (interesesArr.length > 5) throw new Error('Máximo 5 intereses');

      const cambios = { nombre: form.nombre.trim(), biografia: form.biografia.trim(), ciudad: form.ciudad.trim(), intereses: interesesArr, genero: form.genero };
      if (form.edad.trim()) cambios.edad = parseInt(form.edad, 10);

      const { data } = await api.patch('/usuarios/yo', cambios);
      setPerfil(data.datos); await actualizarUsuario(data.datos); setEditando(false);
      Alert.alert('Listo', 'Perfil actualizado');
    } catch (e) {
      if (e.error?.codigo === 'NO_AUTENTICADO' || e?.response?.status === 401) return;
      const mapa = {}; (e.error?.detalles || []).forEach((d) => { mapa[d.campo] = d.mensaje; }); setErrores(mapa);
      if (!e.error?.detalles?.length) Alert.alert('Error', e.error?.mensaje || e.message || 'No se pudo guardar');
    } finally { setGuardando(false); }
  };

  const cancelar = () => {
    if (perfil) setForm({ nombre: perfil.nombre || '', biografia: perfil.biografia || '', ciudad: perfil.ciudad || '', edad: perfil.edad ? String(perfil.edad) : '', intereses: (perfil.intereses || []).join(', '), genero: perfil.genero || 'prefiero_no_decir' });
    setErrores({}); setEditando(false);
  };

  if (cargando) return <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: tema.colores.fondo }}><ActivityIndicator size="large" color={tema.colores.primario} /></View>;
  if (!perfil) return <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: tema.colores.fondo, padding: 30 }}><Text style={{ color: tema.colores.textoPrincipal, fontSize: 16, textAlign: 'center' }}>No se pudo cargar el perfil</Text></View>;

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: tema.colores.fondo }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <View style={estilo.cabecera}>
          <TouchableOpacity onPress={cambiarFoto} disabled={subiendoFoto}>
            {perfil.fotoPerfilUrl ? <Image source={{ uri: perfil.fotoPerfilUrl }} style={estilo.foto} /> : <View style={[estilo.foto, estilo.fotoVacia]}><Text style={estilo.inicial}>{(perfil.nombre || '?').charAt(0).toUpperCase()}</Text></View>}
            <View style={estilo.camaraBadge}>{subiendoFoto ? <ActivityIndicator color="#fff" size="small" /> : <Ionicons name="camera" size={16} color="#fff" />}</View>
          </TouchableOpacity>
          <Text style={estilo.nombre}>{perfil.nombre}</Text>
          <Text style={estilo.usuario}>@{perfil.nombreUsuario}</Text>
        </View>

        <View style={estilo.seccion}>
          <View style={estilo.cabeceraSeccion}>
            <Text style={estilo.tituloSeccion}>{editando ? 'Editando' : 'Información'}</Text>
            {!editando && <TouchableOpacity onPress={() => setEditando(true)}><Text style={estilo.accion}>Editar</Text></TouchableOpacity>}
          </View>

          {editando ? (
            <>
              <Campo etiqueta="Nombre" valor={form.nombre} onCambiar={(v) => setForm({ ...form, nombre: v.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑ\s]/g, '') })} maxLength={40} error={errores.nombre} tema={tema} estilo={estilo} />
              <Campo etiqueta="Biografía" valor={form.biografia} onCambiar={(v) => setForm({ ...form, biografia: v })} maxLength={250} error={errores.biografia} tema={tema} estilo={estilo} multiline />
              <Campo etiqueta="Ciudad" valor={form.ciudad} onCambiar={(v) => setForm({ ...form, ciudad: v })} maxLength={80} error={errores.ciudad} tema={tema} estilo={estilo} />
              <Campo etiqueta="Edad" valor={form.edad} onCambiar={(v) => setForm({ ...form, edad: v.replace(/[^0-9]/g, '') })} maxLength={3} error={errores.edad} tema={tema} estilo={estilo} keyboardType="numeric" />
              <Campo etiqueta="Intereses (separados por coma, máx 5)" valor={form.intereses} onCambiar={(v) => setForm({ ...form, intereses: v })} maxLength={150} error={errores.intereses} tema={tema} estilo={estilo} />

              <Text style={estilo.etiqueta}>Género</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                {GENEROS.map((g) => (
                  <TouchableOpacity key={g.val} onPress={() => setForm({ ...form, genero: g.val })} style={[estilo.chipGenero, form.genero === g.val && estilo.chipGeneroActivo]}>
                    <Text style={[estilo.chipTexto, form.genero === g.val && estilo.chipTextoActivo]}>{g.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={{ flexDirection: 'row', gap: 8, marginTop: 16 }}>
                <TouchableOpacity style={estilo.botonCancelar} onPress={cancelar} disabled={guardando}><Text style={estilo.textoCancelar}>Cancelar</Text></TouchableOpacity>
                <TouchableOpacity style={[estilo.botonGuardar, guardando && { opacity: 0.6 }]} onPress={guardar} disabled={guardando}>{guardando ? <ActivityIndicator color="#fff" /> : <Text style={estilo.textoGuardar}>Guardar</Text>}</TouchableOpacity>
              </View>
            </>
          ) : (
            <>
              <Fila etiqueta="Correo" valor={perfil.correo} tema={tema} estilo={estilo} />
              <Fila etiqueta="Ciudad" valor={perfil.ciudad || '—'} tema={tema} estilo={estilo} />
              <Fila etiqueta="Edad" valor={perfil.edad || '—'} tema={tema} estilo={estilo} />
              <Fila etiqueta="Género" valor={perfil.genero || '—'} tema={tema} estilo={estilo} />
              <Fila etiqueta="Biografía" valor={perfil.biografia || '—'} tema={tema} estilo={estilo} />
              <Fila etiqueta="Intereses" valor={(perfil.intereses || []).join(', ') || '—'} tema={tema} estilo={estilo} />
            </>
          )}
        </View>

        <TouchableOpacity style={estilo.cerrarSesion} onPress={cerrarSesion}>
          <Ionicons name="log-out-outline" size={18} color={tema.colores.error} />
          <Text style={[estilo.cerrarSesionTexto, { marginLeft: 6 }]}>Cerrar sesión</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Fila({ etiqueta, valor, tema, estilo }) { return (<View style={estilo.fila}><Text style={estilo.filaEtiqueta}>{etiqueta}</Text><Text style={estilo.filaValor}>{valor}</Text></View>); }
function Campo({ etiqueta, valor, onCambiar, error, tema, estilo, ...props }) { return (<><Text style={estilo.etiqueta}>{etiqueta}</Text><TextInput style={[estilo.input, error && estilo.inputError]} value={valor} onChangeText={onCambiar} placeholderTextColor={tema.colores.textoSecundario} {...props} />{error && <Text style={estilo.error}>{error}</Text>}</>); }

function crearEstilos(tema) {
  return StyleSheet.create({
    cabecera: { alignItems: 'center', paddingVertical: 30 }, foto: { width: 120, height: 120, borderRadius: 60 }, fotoVacia: { backgroundColor: tema.colores.primarioSuave, justifyContent: 'center', alignItems: 'center' }, inicial: { fontSize: 48, fontWeight: '700', color: tema.colores.primario }, camaraBadge: { position: 'absolute', right: 0, bottom: 0, width: 36, height: 36, borderRadius: 18, backgroundColor: tema.colores.primario, justifyContent: 'center', alignItems: 'center', borderWidth: 3, borderColor: tema.colores.fondo }, nombre: { fontSize: 22, fontWeight: '700', color: tema.colores.textoPrincipal, marginTop: 12 }, usuario: { color: tema.colores.textoSecundario, marginTop: 2 }, seccion: { backgroundColor: tema.colores.tarjeta, marginHorizontal: 16, padding: 16, borderRadius: 16, borderWidth: 1, borderColor: tema.colores.borde }, cabeceraSeccion: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }, tituloSeccion: { fontSize: 12, fontWeight: '700', color: tema.colores.primario, textTransform: 'uppercase', letterSpacing: 0.5 }, accion: { color: tema.colores.primario, fontWeight: '700' }, fila: { paddingVertical: 8 }, filaEtiqueta: { fontSize: 12, color: tema.colores.textoSecundario }, filaValor: { fontSize: 15, color: tema.colores.textoPrincipal, marginTop: 2 }, etiqueta: { fontSize: 12, fontWeight: '600', color: tema.colores.textoSecundario, marginBottom: 6, marginTop: 10 }, input: { borderWidth: 1, borderColor: tema.colores.inputBorde, backgroundColor: tema.colores.inputFondo, borderRadius: 10, padding: 12, fontSize: 15, color: tema.colores.textoPrincipal }, inputError: { borderColor: tema.colores.error }, error: { color: tema.colores.error, fontSize: 12, marginTop: 4 }, chipGenero: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, borderWidth: 1, borderColor: tema.colores.borde, backgroundColor: tema.colores.inputFondo }, chipGeneroActivo: { backgroundColor: tema.colores.primario, borderColor: tema.colores.primario }, chipTexto: { fontSize: 13, color: tema.colores.textoPrincipal }, chipTextoActivo: { color: '#fff', fontWeight: '700' }, botonCancelar: { flex: 1, padding: 12, borderRadius: 10, borderWidth: 1, borderColor: tema.colores.borde, alignItems: 'center' }, textoCancelar: { color: tema.colores.textoPrincipal, fontWeight: '600' }, botonGuardar: { flex: 1, padding: 12, borderRadius: 10, backgroundColor: tema.colores.primario, alignItems: 'center' }, textoGuardar: { color: '#fff', fontWeight: '700' }, cerrarSesion: { marginTop: 24, marginHorizontal: 16, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: tema.colores.error, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }, cerrarSesionTexto: { color: tema.colores.error, fontWeight: '700' },
  });
}