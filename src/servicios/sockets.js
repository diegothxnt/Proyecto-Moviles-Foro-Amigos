const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const Usuario = require('../modelos/Usuario');
const Chat = require('../modelos/Chat');
const mensajeServicio = require('./mensajeServicio');

let io = null;

function inicializarSockets(servidorHttp) {
  io = new Server(servidorHttp, {
    cors: { origin: '*', methods: ['GET', 'POST'] },
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('Token no proporcionado'));

      const payload = jwt.verify(token, process.env.JWT_SECRETO);
      const usuario = await Usuario.findById(payload.id).select('-contrasenaHash');
      if (!usuario || !usuario.activo) return next(new Error('Usuario no válido'));

      socket.data.usuario = usuario;
      next();
    } catch (_err) {
      next(new Error('Token inválido'));
    }
  });

  io.on('connection', async (socket) => {
    const usuario = socket.data.usuario;
    socket.join(`usuario:${usuario._id}`);

    const chats = await Chat.find({ participantes: usuario._id }).select('_id').lean();
    chats.forEach((c) => socket.join(`chat:${c._id}`));

    socket.emit('conectado', { usuarioId: usuario._id.toString(), chats: chats.map((c) => c._id.toString()) });

    socket.on('chat:entrar', async ({ chatId } = {}, callback) => {
      const chat = await Chat.findOne({ _id: chatId, participantes: usuario._id }).lean();
      if (!chat) return callback?.({ ok: false, error: 'Chat no encontrado' });
      socket.join(`chat:${chatId}`);
      callback?.({ ok: true });
    });

    socket.on('chat:salir', ({ chatId } = {}, callback) => {
      socket.leave(`chat:${chatId}`);
      callback?.({ ok: true });
    });

    socket.on('mensaje:enviar', async (payload, callback) => {
      try {
        const { chatId, contenido } = payload || {};
        const { mensaje, chat } = await mensajeServicio.crearMensajeTexto(usuario._id, chatId, contenido);

        // 1. Emitir a la sala del chat (para los que están viendo la conversación)
        io.to(`chat:${chat._id}`).emit('mensaje:nuevo', { mensaje: mensaje.toJSON(), chat: { _id: chat._id } });

        // 2. Avisar a la sala personal del RECEPTOR (para el badge numérico)
        const receptorId = chat.participantes.find(p => p.toString() !== usuario._id.toString());
        if (receptorId) {
          io.to(`usuario:${receptorId}`).emit('notificacion:mensaje', { chatId: chat._id });
        }

        callback?.({ ok: true, mensaje: mensaje.toJSON() });
      } catch (err) {
        callback?.({ ok: false, error: { codigo: err.codigo || 'INTERNO', mensaje: err.message } });
      }
    });

    socket.on('mensaje:leer', async ({ chatId } = {}, callback) => {
      try {
        const resultado = await mensajeServicio.marcarComoLeidos(usuario._id, chatId);
        io.to(`chat:${chatId}`).emit('mensaje:leido', { chatId, usuarioId: usuario._id.toString(), cantidad: resultado.cantidad });
        callback?.({ ok: true, ...resultado });
      } catch (err) {
        callback?.({ ok: false, error: { mensaje: err.message } });
      }
    });
  });

  return io;
}

function obtenerIo() {
  if (!io) throw new Error('Socket.io no inicializado');
  return io;
}

module.exports = { inicializarSockets, obtenerIo };