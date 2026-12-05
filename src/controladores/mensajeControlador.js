// =========================================================
// Controlador de mensajes.
// =========================================================
const { exito, creado } = require('../utilidades/respuestas');
const mensajeServicio = require('../servicios/mensajeServicio');
const { eliminarArchivo } = require('../servicios/almacenamiento');
const { obtenerIo } = require('../servicios/sockets');

async function listarHistorial(req, res, next) {
  try {
    const { antes, limite } = req.query;
    const resultado = await mensajeServicio.obtenerHistorial(
      req.usuario._id, req.params.chatId, { antes, limite }
    );
    return exito(res, resultado.mensajes, { paginacion: { hayMas: resultado.hayMas } });
  } catch (err) {
    return next(err);
  }
}

async function enviarTexto(req, res, next) {
  try {
    const { contenido } = req.body;
    const { mensaje, chat } = await mensajeServicio.crearMensajeTexto(
      req.usuario._id, req.params.chatId, contenido
    );

    try {
      obtenerIo().to(`chat:${chat._id}`).emit('mensaje:nuevo', {
        mensaje: mensaje.toJSON(),
        chat: { _id: chat._id, ultimoMensaje: chat.ultimoMensaje, ultimoMensajeFecha: chat.ultimoMensajeFecha },
      });
    } catch (e) {}

    return creado(res, mensaje);
  } catch (err) {
    return next(err);
  }
}

async function enviarImagen(req, res, next) {
  try {
    // 🔥 FIX: Recibimos `contenido` del body
    const { mensaje, chat } = await mensajeServicio.crearMensajeImagen(
      req.usuario._id, req.params.chatId, req.file, req.body.contenido
    );

    try {
      obtenerIo().to(`chat:${chat._id}`).emit('mensaje:nuevo', {
        mensaje: mensaje.toJSON(),
        chat: { _id: chat._id, ultimoMensaje: chat.ultimoMensaje, ultimoMensajeFecha: chat.ultimoMensajeFecha },
      });
    } catch (e) {}

    return creado(res, mensaje);
  } catch (err) {
    if (req.file) await eliminarArchivo(req.file.filename);
    return next(err);
  }
}

async function marcarLeidos(req, res, next) {
  try {
    const resultado = await mensajeServicio.marcarComoLeidos(req.usuario._id, req.params.chatId);
    try {
      obtenerIo().to(`chat:${req.params.chatId}`).emit('mensaje:leido', {
        chatId: req.params.chatId, usuarioId: req.usuario._id.toString(), cantidad: resultado.cantidad,
      });
    } catch (_e) {}
    return exito(res, resultado);
  } catch (err) {
    return next(err);
  }
}

module.exports = { listarHistorial, enviarTexto, enviarImagen, marcarLeidos };