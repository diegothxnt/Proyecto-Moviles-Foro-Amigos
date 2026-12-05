// =========================================================
// Servicio de autenticación
// Toda la lógica de negocio vive aquí. Los controladores solo
// orquestan req/res.
// =========================================================
const jwt = require('jsonwebtoken');
const Usuario = require('../modelos/Usuario');
const ErrorApi = require('../utilidades/ErrorApi');
const { eliminarArchivo } = require('./almacenamiento');

/**
 * Firma un JWT con el ID del usuario.
 * @param {object} usuario  Documento Mongoose
 * @returns {string} token
 */
function firmarToken(usuario) {
  return jwt.sign(
    { id: usuario._id.toString() },
    process.env.JWT_SECRETO,
    { expiresIn: process.env.JWT_EXPIRA }
  );
}

/**
 * Registra un usuario nuevo.
 * - Verifica duplicados (correo / nombreUsuario).
 * - Si Multer guardó un archivo y la creación falla, lo limpia.
 * @param {object} datos          Campos ya validados/sanitizados
 * @param {object|null} archivo   req.file de Multer (o null)
 * @returns {{ usuario: object, token: string }}
 */
async function registrarUsuario(datos, archivo) {
  const { nombre, nombreUsuario, correo, contrasena, edad, genero, biografia } =
    datos;

  // 1. Verificar duplicados antes de crear
  const existente = await Usuario.findOne({
    $or: [{ correo }, { nombreUsuario }],
  }).lean();

  if (existente) {
    if (archivo) await eliminarArchivo(archivo.filename);
    const campo = existente.correo === correo ? 'correo' : 'nombreUsuario';
    const mensaje =
      campo === 'correo'
        ? 'Este correo ya está registrado'
        : 'Este nombre de usuario ya existe';
    throw new ErrorApi(409, 'CONFLICTO', 'Datos ya registrados', [
      { campo, mensaje },
    ]);
  }

  // 2. Crear usuario; limpiar archivo si algo falla
  try {
    const usuario = await Usuario.create({
      nombre,
      nombreUsuario,
      correo,
      contrasenaHash: contrasena, // el pre-save hook lo hashea
      edad,
      genero,
      biografia,
      fotoPerfil: archivo ? archivo.filename : '',
    });

    return { usuario, token: firmarToken(usuario) };
  } catch (err) {
    if (archivo) await eliminarArchivo(archivo.filename);
    throw err;
  }
}

/**
 * Inicia sesión.
 * @param {string} correo
 * @param {string} contrasena
 * @returns {{ usuario: object, token: string }}
 */
async function iniciarSesion(correo, contrasena) {
  const usuario = await Usuario.findOne({ correo }).select('+contrasenaHash');

  if (!usuario) {
    throw new ErrorApi(401, 'NO_AUTENTICADO', 'Correo o contraseña incorrectos');
  }
  if (!usuario.activo) {
    throw new ErrorApi(403, 'PROHIBIDO', 'La cuenta está desactivada');
  }

  const coincide = await usuario.compararContrasena(contrasena);
  if (!coincide) {
    throw new ErrorApi(401, 'NO_AUTENTICADO', 'Correo o contraseña incorrectos');
  }

  usuario.ultimaConexion = new Date();
  await usuario.save();
  usuario.contrasenaHash = undefined;

  return { usuario, token: firmarToken(usuario) };
}

module.exports = { registrarUsuario, iniciarSesion };