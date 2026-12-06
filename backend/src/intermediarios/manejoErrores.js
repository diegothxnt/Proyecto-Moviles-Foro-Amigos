// =========================================================
// Middlewares de validación y manejo global de errores
// =========================================================
const { validationResult } = require('express-validator');
const { error } = require('../utilidades/respuestas');

/**
 * Corta la petición si express-validator detectó errores.
 * Convierte los errores al formato del contrato de API.
 *
 * Uso:
 *   router.post('/ruta', [body('campo').isEmail(), validarEntrada], controlador);
 */
function validarEntrada(req, res, next) {
  const resultado = validationResult(req);
  if (resultado.isEmpty()) return next();

  const detalles = resultado.array({ onlyFirstError: true }).map((e) => ({
    campo: e.path,
    mensaje: e.msg,
  }));

  return error(res, 400, 'VALIDACION', 'Datos inválidos', detalles);
}

/**
 * Middleware final (SIEMPRE al final de aplicacion.js).
 * Captura errores lanzados o pasados con next(err) en cualquier ruta.
 */
function manejadorErroresGlobal(err, _req, res, _next) {
  // Log para depuración (en producción podrías silenciarlo)
  console.error('💥 Error capturado:', err.name, '—', err.message);

  // --- Errores de validación de Mongoose ---
  if (err.name === 'ValidationError' && err.errors) {
    const detalles = Object.values(err.errors).map((e) => ({
      campo: e.path,
      mensaje: e.message,
    }));
    return error(res, 400, 'VALIDACION', 'Datos inválidos', detalles);
  }

  // --- CastError (ej: ObjectId malformado) ---
  if (err.name === 'CastError') {
    return error(res, 400, 'VALIDACION', 'Identificador inválido', [
      { campo: err.path, mensaje: `Formato inválido para ${err.path}` },
    ]);
  }

  // --- Duplicado de clave única (email, username, etc.) ---
  if (err.code === 11000) {
    const campo = Object.keys(err.keyPattern || {})[0] || 'campo';
    return error(res, 409, 'CONFLICTO', `El ${campo} ya está registrado`, [
      { campo, mensaje: 'Ya existe un registro con este valor' },
    ]);
  }

  // --- Errores de JWT ---
  if (err.name === 'JsonWebTokenError') {
    return error(res, 401, 'NO_AUTENTICADO', 'Token inválido');
  }
  if (err.name === 'TokenExpiredError') {
    return error(res, 401, 'NO_AUTENTICADO', 'Token expirado');
  }

  // --- Errores de multer (subida de archivos) ---
  if (err.code === 'LIMIT_FILE_SIZE') {
    return error(res, 400, 'VALIDACION', 'El archivo excede el tamaño máximo permitido');
  }
  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    return error(res, 400, 'VALIDACION', `Campo de archivo inesperado: ${err.field}`);
  }

  // --- Errores con status explícito (los lanza el propio código) ---
  if (err.status && err.codigo) {
    return error(res, err.status, err.codigo, err.message, err.detalles || []);
  }

  // --- Fallback 500 ---
  return error(res, 500, 'INTERNO', 'Error interno del servidor');
}

module.exports = { validarEntrada, manejadorErroresGlobal };