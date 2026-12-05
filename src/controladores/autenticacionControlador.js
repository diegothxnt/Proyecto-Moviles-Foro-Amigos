// =========================================================
// Controlador de autenticación
// - Solo maneja req/res.
// - Extrae explícitamente los campos permitidos.
// - Delega la lógica al servicio.
// =========================================================
const { creado, exito } = require('../utilidades/respuestas');
const autenticacionServicio = require('../servicios/autenticacionServicio');

/**
 * POST /api/v1/autenticacion/registro
 * Multipart con `fotoPerfil` opcional.
 */
async function registro(req, res, next) {
  try {
    // Extracción explícita (whitelist)
    const {
      nombre,
      nombreUsuario,
      correo,
      contrasena,
      edad,
      genero,
      biografia,
    } = req.body;

    const datos = {
      nombre,
      nombreUsuario,
      correo,
      contrasena,
      edad,
      genero,
      biografia,
    };

    const resultado = await autenticacionServicio.registrarUsuario(
      datos,
      req.file
    );
    return creado(res, resultado);
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/v1/autenticacion/inicio-sesion
 */
async function inicioSesion(req, res, next) {
  try {
    const { correo, contrasena } = req.body;
    const resultado = await autenticacionServicio.iniciarSesion(
      correo,
      contrasena
    );
    return exito(res, resultado);
  } catch (err) {
    return next(err);
  }
}

module.exports = { registro, inicioSesion };