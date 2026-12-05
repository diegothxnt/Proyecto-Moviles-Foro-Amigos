// =========================================================
// Servicio de mensajes.
// =========================================================
const mongoose = require('mongoose');
const Chat = require('../modelos/Chat');
const Mensaje = require('../modelos/Mensaje');
const Usuario = require('../modelos/Usuario');
const ErrorApi = require('../utilidades/ErrorApi');

async function verificarPertenencia(chatId, usuarioId) {
  if (!mongoose.Types.ObjectId.isValid(chatId)) throw new ErrorApi(400, 'VALIDACION', 'chatId inválido');
  const chat = await Chat.findOne({ _id: chatId, participantes: usuarioId });
  if (!chat) throw new ErrorApi(404, 'NO_ENCONTRADO', 'Chat no encontrado');
  return chat;
}

async function verificarBloqueo(usuarioId, chatId) {
  const chat = await Chat.findById(chatId);
  const otroId = chat.participantes.find((p) => p.toString() !== usuarioId.toString());
  
  const yo = await Usuario.findById(usuarioId).select('bloqueados');
  const otro = await Usuario.findById(otroId).select('bloqueados');

  const misBloqueos = yo?.bloqueados || [];
  const susBloqueos = otro?.bloqueados || [];

  if (misBloqueos.includes(otroId) || susBloqueos.includes(usuarioId)) {
    throw new ErrorApi(403, 'BLOQUEADO', 'No puedes enviar mensajes a este contacto');
  }
}

async function crearMensajeTexto(emisorId, chatId, contenido) {
  const chat = await verificarPertenencia(chatId, emisorId);
  await verificarBloqueo(emisorId, chatId);

  if (!contenido || !contenido.trim()) throw new ErrorApi(400, 'VALIDACION', 'El mensaje no puede estar vacío');

  const mensaje = await Mensaje.create({ chat: chat._id, emisor: emisorId, tipo: 'texto', contenido: contenido.trim() });
  chat.ultimoMensaje = mensaje._id;
  chat.ultimoMensajeFecha = mensaje.createdAt;
  await chat.save();
  return { mensaje, chat };
}

async function crearMensajeImagen(emisorId, chatId, archivo, contenido = '') {
  const chat = await verificarPertenencia(chatId, emisorId);
  await verificarBloqueo(emisorId, chatId);

  if (!archivo) throw new ErrorApi(400, 'VALIDACION', 'No se envió imagen', [{ campo: 'imagen', mensaje: 'Archivo requerido' }]);

  const mensaje = await Mensaje.create({
    chat: chat._id, 
    emisor: emisorId, 
    tipo: 'imagen', 
    imagenUrl: archivo.path, // 🔥 Cloudinary usa .path
    contenido: contenido ? contenido.trim() : '',
  });

  chat.ultimoMensaje = mensaje._id;
  chat.ultimoMensajeFecha = mensaje.createdAt;
  await chat.save();
  return { mensaje, chat };
}

async function obtenerHistorial(usuarioId, chatId, { antes, limite } = {}) {
  const chat = await verificarPertenencia(chatId, usuarioId);
  const filtro = { chat: chat._id };
  if (antes) filtro.createdAt = { $lt: new Date(antes) };

  const limiteFinal = limite || 30;
  const mensajes = await Mensaje.find(filtro).sort({ createdAt: -1 }).limit(limiteFinal).populate('emisor', 'nombre nombreUsuario fotoPerfil').lean();

  const base = process.env.URL_BASE || '';
  const mensajesEnriquecidos = mensajes.map((m) => {
    if (m.tipo === 'imagen' && m.imagenUrl) {
      // Si ya es de Cloudinary, la deja igual. Si es local antigua, le concatena el base.
      m.imagenCompletaUrl = m.imagenUrl.startsWith('http') ? m.imagenUrl : `${base}/archivos/${m.imagenUrl}`;
    }
    return m;
  });

  return { mensajes: mensajesEnriquecidos, hayMas: mensajes.length === limiteFinal };
}

async function marcarComoLeidos(usuarioId, chatId) {
  const chat = await verificarPertenencia(chatId, usuarioId);
  const resultado = await Mensaje.updateMany(
    { chat: chat._id, emisor: { $ne: usuarioId }, leidoPor: { $ne: usuarioId } },
    { $addToSet: { leidoPor: usuarioId } }
  );
  return { cantidad: resultado.modifiedCount };
}

module.exports = { crearMensajeTexto, crearMensajeImagen, obtenerHistorial, marcarComoLeidos, verificarPertenencia };