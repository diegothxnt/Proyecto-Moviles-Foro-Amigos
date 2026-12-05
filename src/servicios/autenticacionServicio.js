// =========================================================
// Servicio de autenticación
// =========================================================
const jwt = require('jsonwebtoken');
const Usuario = require('../modelos/Usuario');
const ErrorApi = require('../utilidades/ErrorApi');
const { eliminarArchivo } = require('./almacenamiento');

function firmarToken(usuario) {
  return jwt.sign(
    { id: usuario._id.toString() },
    process.env.JWT_SECRETO,
    { expiresIn: process.env.JWT_EXPIRA }
  );
}

async function registrarUsuario(datos, archivo) {
  const { nombre, nombreUsuario, correo, contrasena, edad, genero, biografia } = datos;

  const existente = await Usuario.findOne({ $or: [{ correo }, { nombreUsuario }] }).lean();

  if (existente) {
    if (archivo) await eliminarArchivo(archivo.path); // 🔥 Cloudinary usa .path
    const campo = existente.correo === correo ? 'correo' : 'nombreUsuario';
    const mensaje = campo === 'correo' ? 'Este correo ya está registrado' : 'Este nombre de usuario ya existe';
    throw new ErrorApi(409, 'CONFLICTO', 'Datos ya registrados', [{ campo, mensaje }]);
  }

  try {
    const usuario = await Usuario.create({
      nombre,
      nombreUsuario,
      correo,
      contrasenaHash: contrasena,
      edad,
      genero,
      biografia,
      fotoPerfil: archivo ? archivo.path : '', // 🔥 Cloudinary usa .path
    });

    return { usuario, token: firmarToken(usuario) };
  } catch (err) {
    if (archivo) await eliminarArchivo(archivo.path); // 🔥 Cloudinary usa .path
    throw err;
  }
}

async function iniciarSesion(correo, contrasena) {
  const usuario = await Usuario.findOne({ correo }).select('+contrasenaHash');

  if (!usuario) throw new ErrorApi(401, 'NO_AUTENTICADO', 'Correo o contraseña incorrectos');
  if (!usuario.activo) throw new ErrorApi(403, 'PROHIBIDO', 'La cuenta está desactivada');

  const coincide = await usuario.compararContrasena(contrasena);
  if (!coincide) throw new ErrorApi(401, 'NO_AUTENTICADO', 'Correo o contraseña incorrectos');

  usuario.ultimaConexion = new Date();
  await usuario.save();
  usuario.contrasenaHash = undefined;

  return { usuario, token: firmarToken(usuario) };
}

module.exports = { registrarUsuario, iniciarSesion };