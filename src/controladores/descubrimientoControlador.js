// =========================================================
// Controlador de descubrimiento
// =========================================================
const { exito, creado } = require('../utilidades/respuestas');
const descubrimientoServicio = require('../servicios/descubrimientoServicio');
const { obtenerIo } = require('../servicios/sockets');

async function listarCandidatos(req, res, next) {
  try {
    const filtros = {
      ciudad: req.query.ciudad,
      genero: req.query.genero,
      edadMin: req.query.edadMin,
      edadMax: req.query.edadMax,
    };
    const paginacion = {
      pagina: req.query.pagina || 1,
      limite: req.query.limite || 20,
    };
    const { datos, paginacion: pag } = await descubrimientoServicio.obtenerCandidatos(
        req.usuario._id, filtros, paginacion
      );
    return exito(res, datos, { paginacion: pag });
  } catch (err) {
    return next(err);
  }
}

async function listarSolicitudes(req, res, next) {
  try {
    const { datos, total } = await descubrimientoServicio.obtenerSolicitudes(req.usuario._id);
    return exito(res, datos, { paginacion: { total } });
  } catch (err) {
    return next(err);
  }
}

async function decidir(req, res, next) {
  try {
    const { receptorId, tipo } = req.body;
    const resultado = await descubrimientoServicio.registrarDecision(
      req.usuario._id, receptorId, tipo
    );

    // 🔥 FIX: Notificar por socket al receptor si es un "like"
    if (tipo === 'aceptar') {
      try {
        obtenerIo().to(`usuario:${receptorId}`).emit('solicitud:nueva', { emisorId: req.usuario._id });
      } catch (e) {
        console.warn('⚠️  No se pudo emitir solicitud:nueva:', e.message);
      }
    }

    return creado(res, resultado);
  } catch (err) {
    return next(err);
  }
}

module.exports = { listarCandidatos, listarSolicitudes, decidir };