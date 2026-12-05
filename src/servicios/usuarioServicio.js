// =========================================================
// Servicio de usuarios/perfil
// Encapsula toda la lógica de negocio y manejo de archivos.
// =========================================================
const Usuario = require('../modelos/Usuario');
const ErrorApi = require('../utilidades/ErrorApi');
const { eliminarArchivo } = require('./almacenamiento');

/**
 * Busca un usuario por ID (para perfil público).
 * @param {string} id
 * @returns {Promise<object>}
 */
async function obtenerPorId(id) {
  const usuario = await Usuario.findById(id);
  if (!usuario) {
    throw new ErrorApi(404, 'NO_ENCONTRADO', 'Usuario no encontrado');
  }
  return usuario;
}

/**
 * Actualiza parcialmente (PATCH).
 * @param {string} usuarioId
 * @param {object} cambios  Solo campos presentes (ya filtrados por el controlador)
 * @returns {Promise<object>}
 */
async function actualizarParcial(usuarioId, cambios) {
  // Si no hay cambios, devolver el documento actual sin escribir
  if (Object.keys(cambios).length === 0) {
    const usuario = await Usuario.findById(usuarioId);
    if (!usuario) {
      throw new ErrorApi(404, 'NO_ENCONTRADO', 'Usuario no encontrado');
    }
    return usuario;
  }

  const actualizado = await Usuario.findByIdAndUpdate(
    usuarioId,
    { $set: cambios },
    { new: true, runValidators: true }
  );
  if (!actualizado) {
    throw new ErrorApi(404, 'NO_ENCONTRADO', 'Usuario no encontrado');
  }
  return actualizado;
}

/**
 * Reemplaza el perfil completo (PUT).
 * - `nombre` es obligatorio (validado en la ruta).
 * - Campos opcionales ausentes se resetean a sus valores por defecto.
 * - `edad` ausente se elimina del documento.
 * @param {string} usuarioId
 * @param {object} datos
 * @returns {Promise<object>}
 */
async function reemplazarPerfil(usuarioId, datos) {
  const conjunto = {
    nombre: datos.nombre,
    biografia: datos.biografia ?? '',
    ciudad: datos.ciudad ?? '',
    intereses: datos.intereses ?? [],
    genero: datos.genero ?? 'prefiero_no_decir',
  };

  const update = { $set: conjunto };

  if (datos.edad === undefined) {
    update.$unset = { edad: '' };
  } else {
    update.$set.edad = datos.edad;
  }

  const actualizado = await Usuario.findByIdAndUpdate(usuarioId, update, {
    new: true,
    runValidators: true,
  });
  if (!actualizado) {
    throw new ErrorApi(404, 'NO_ENCONTRADO', 'Usuario no encontrado');
  }
  return actualizado;
}

/**
 * Reemplaza la foto de perfil (PUT /yo/foto).
 * - Si el guardado falla, elimina el archivo nuevo.
 * - Si tiene éxito, elimina el archivo anterior.
 * @param {object} usuario       Documento Mongoose ya autenticado
 * @param {object|undefined} archivo  req.file de Multer
 * @returns {Promise<object>}
 */
async function actualizarFoto(usuario, archivo) {
  if (!archivo) {
    throw new ErrorApi(400, 'VALIDACION', 'No se envió imagen', [
      { campo: 'fotoPerfil', mensaje: 'Archivo de imagen requerido' },
    ]);
  }

  const anterior = usuario.fotoPerfil;

  try {
    usuario.fotoPerfil = archivo.filename;
    await usuario.save();
  } catch (err) {
    await eliminarArchivo(archivo.filename);
    throw err;
  }

  if (anterior && anterior !== archivo.filename) {
    await eliminarArchivo(anterior);
  }
  return usuario;
}

/**
 * Elimina la foto de perfil (DELETE /yo/foto).
 * @param {object} usuario
 * @returns {Promise<object>}
 */
async function eliminarFoto(usuario) {
  const anterior = usuario.fotoPerfil;
  usuario.fotoPerfil = '';
  await usuario.save();
  await eliminarArchivo(anterior);
  return usuario;
}

/**
 * Desactiva la cuenta (soft delete, DELETE /yo).
 * @param {object} usuario
 */
async function desactivarCuenta(usuario) {
  usuario.activo = false;
  await usuario.save();
}

module.exports = {
  obtenerPorId,
  actualizarParcial,
  reemplazarPerfil,
  actualizarFoto,
  eliminarFoto,
  desactivarCuenta,
};