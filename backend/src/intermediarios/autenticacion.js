// =========================================================
// Middleware de autenticación con JWT
// - Lee "Authorization: Bearer <token>"
// - Verifica firma y expiración
// - Carga el usuario en req.usuario (sin contrasenaHash)
// - Propaga errores al manejadorErroresGlobal
// =========================================================
const jwt = require('jsonwebtoken');
const Usuario = require('../modelos/Usuario');
const { error } = require('../utilidades/respuestas');

async function verificarToken(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    if (!header.startsWith('Bearer ')) {
      return error(res, 401, 'NO_AUTENTICADO', 'Token no proporcionado');
    }

    const token = header.slice(7).trim();
    const payload = jwt.verify(token, process.env.JWT_SECRETO);

    const usuario = await Usuario.findById(payload.id);
    if (!usuario) {
      return error(res, 401, 'NO_AUTENTICADO', 'Usuario no encontrado');
    }
    if (!usuario.activo) {
      return error(res, 403, 'PROHIBIDO', 'La cuenta está desactivada');
    }

    req.usuario = usuario;
    return next();
  } catch (err) {
    // JsonWebTokenError y TokenExpiredError los maneja el handler global
    return next(err);
  }
}

module.exports = { verificarToken };