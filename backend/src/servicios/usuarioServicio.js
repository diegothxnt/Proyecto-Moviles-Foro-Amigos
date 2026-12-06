// =========================================================
// Servicio de usuarios/perfil
// =========================================================
const Usuario = require('../modelos/Usuario');
const ErrorApi = require('../utilidades/ErrorApi');
const { eliminarArchivo } = require('./almacenamiento');

async function obtenerPorId(id) {
  const usuario = await Usuario.findById(id);
  if (!usuario) throw new ErrorApi(404, 'NO_ENCONTRADO', 'Usuario no encontrado');
  return usuario;
}

async function actualizarParcial(usuarioId, cambios) {
  if (Object.keys(cambios).length === 0) {
    const usuario = await Usuario.findById(usuarioId);
    if (!usuario) throw new ErrorApi(404, 'NO_ENCONTRADO', 'Usuario no encontrado');
    return usuario;
  }

  const actualizado = await Usuario.findByIdAndUpdate(usuarioId, { $set: cambios }, { new: true, runValidators: true });
  if (!actualizado) throw new ErrorApi(404, 'NO_ENCONTRADO', 'Usuario no encontrado');
  return actualizado;
}

async function reemplazarPerfil(usuarioId, datos) {
  const conjunto = {
    nombre: datos.nombre,
    biografia: datos.biografia ?? '',
    ciudad: datos.ciudad ?? '',
    intereses: datos.intereses ?? [],
    genero: datos.genero ?? 'prefiero_no_decir',
  };

  const update = { $set: conjunto };

  if (datos.edad === undefined) update.$unset = { edad: '' };
  else update.$set.edad = datos.edad;

  const actualizado = await Usuario.findByIdAndUpdate(usuarioId, update, { new: true, runValidators: true });
  if (!actualizado) throw new ErrorApi(404, 'NO_ENCONTRADO', 'Usuario no encontrado');
  return actualizado;
}

async function actualizarFoto(usuario, archivo) {
  if (!archivo) throw new ErrorApi(400, 'VALIDACION', 'No se envió imagen', [{ campo: 'fotoPerfil', mensaje: 'Archivo de imagen requerido' }]);

  const anterior = usuario.fotoPerfil;

  try {
    usuario.fotoPerfil = archivo.path; // 🔥 Cloudinary usa .path
    await usuario.save();
  } catch (err) {
    await eliminarArchivo(archivo.path);
    throw err;
  }

  if (anterior && anterior !== archivo.path) {
    await eliminarArchivo(anterior);
  }
  return usuario;
}

async function eliminarFoto(usuario) {
  const anterior = usuario.fotoPerfil;
  usuario.fotoPerfil = '';
  await usuario.save();
  await eliminarArchivo(anterior);
  return usuario;
}

async function desactivarCuenta(usuario) {
  usuario.activo = false;
  await usuario.save();
}

module.exports = { obtenerPorId, actualizarParcial, reemplazarPerfil, actualizarFoto, eliminarFoto, desactivarCuenta };