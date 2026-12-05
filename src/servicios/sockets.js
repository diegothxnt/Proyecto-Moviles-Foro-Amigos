// =========================================================
// Servidor de Socket.io
// - Autenticación JWT en el handshake.
// - Cada usuario se une a su sala personal `usuario:<id>` y
//   a todas sus salas de chat `chat:<chatId>`.
// - Eventos soportados:
//     cliente → servidor:
//       chat:entrar     { chatId }        (útil si se quiere lazy-join)
//       chat:salir      { chatId }
//       mensaje:enviar  { chatId, contenido }
//       mensaje:leer    { chatId }
//     servidor → cliente:
//       conectado       { usuarioId, chats[] }
//       mensaje:nuevo   { mensaje, chat }
//       mensaje:leido   { chatId, usuarioId, cantidad }
// =========================================================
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

  // ---------- Middleware de autenticación ----------
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('Token no proporcionado'));

      const payload = jwt.verify(token, process.env.JWT_SECRETO);
      const usuario = await Usuario.findById(payload.id).select(
        '-contrasenaHash'
      );
      if (!usuario || !usuario.activo) {
        return next(new Error('Usuario no válido'));
      }

      socket.data.usuario = usuario;
      next();
    } catch (_err) {
      next(new Error('Token inválido'));
    }
  });

  // ---------- Conexión ----------
  io.on('connection', async (socket) => {
    const usuario = socket.data.usuario;
    console.log(
      `🔌 Socket conectado: ${usuario.nombreUsuario} (${socket.id})`
    );

    // 1) Sala personal
    socket.join(`usuario:${usuario._id}`);

    // 2) Auto-unión a todas las salas de chat del usuario.
    //    NOTA: en producción con muchos chats conviene hacer
    //    lazy-join usando el evento `chat:entrar` desde el cliente
    //    y eliminar este bloque para no cargar todas las salas
    //    de golpe.
    const chats = await Chat.find({ participantes: usuario._id })
      .select('_id')
      .lean();
    chats.forEach((c) => socket.join(`chat:${c._id}`));

    socket.emit('conectado', {
      usuarioId: usuario._id.toString(),
      chats: chats.map((c) => c._id.toString()),
    });

    // ---------- chat:entrar ----------
    socket.on('chat:entrar', async ({ chatId } = {}, callback) => {
      try {
        const chat = await Chat.findOne({
          _id: chatId,
          participantes: usuario._id,
        }).lean();
        if (!chat) {
          return callback?.({
            ok: false,
            error: { codigo: 'NO_ENCONTRADO', mensaje: 'Chat no encontrado' },
          });
        }
        socket.join(`chat:${chatId}`);
        callback?.({ ok: true });
      } catch (err) {
        callback?.({
          ok: false,
          error: { codigo: 'INTERNO', mensaje: err.message },
        });
      }
    });

    // ---------- chat:salir ----------
    socket.on('chat:salir', ({ chatId } = {}, callback) => {
      socket.leave(`chat:${chatId}`);
      callback?.({ ok: true });
    });

    // ---------- mensaje:enviar ----------
    socket.on('mensaje:enviar', async (payload, callback) => {
      try {
        const { chatId, contenido } = payload || {};
        const { mensaje, chat } = await mensajeServicio.crearMensajeTexto(
          usuario._id,
          chatId,
          contenido
        );

        // Emitir a TODOS los miembros de la sala (incluido el emisor)
        io.to(`chat:${chat._id}`).emit('mensaje:nuevo', {
          mensaje: mensaje.toJSON(),
          chat: {
            _id: chat._id,
            ultimoMensaje: chat.ultimoMensaje,
            ultimoMensajeFecha: chat.ultimoMensajeFecha,
          },
        });

        callback?.({ ok: true, mensaje: mensaje.toJSON() });
      } catch (err) {
        callback?.({
          ok: false,
          error: {
            codigo: err.codigo || 'INTERNO',
            mensaje: err.message,
            detalles: err.detalles || [],
          },
        });
      }
    });

    // ---------- mensaje:leer ----------
    socket.on('mensaje:leer', async ({ chatId } = {}, callback) => {
      try {
        const resultado = await mensajeServicio.marcarComoLeidos(
          usuario._id,
          chatId
        );

        io.to(`chat:${chatId}`).emit('mensaje:leido', {
          chatId,
          usuarioId: usuario._id.toString(),
          cantidad: resultado.cantidad,
        });

        callback?.({ ok: true, ...resultado });
      } catch (err) {
        callback?.({
          ok: false,
          error: { codigo: err.codigo || 'INTERNO', mensaje: err.message },
        });
      }
    });

    // ---------- disconnect ----------
    socket.on('disconnect', (reason) => {
      console.log(
        `❌ Socket desconectado: ${usuario.nombreUsuario} (${reason})`
      );
    });
  });

  return io;
}

function obtenerIo() {
  if (!io) throw new Error('Socket.io no inicializado');
  return io;
}

module.exports = { inicializarSockets, obtenerIo };