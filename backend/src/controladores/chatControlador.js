const { exito } = require('../utilidades/respuestas');
const Chat = require('../modelos/Chat');

async function listarMisChats(req, res, next) {
  try {
    const chats = await Chat.find({ 
      participantes: req.usuario._id,
      eliminadosPor: { $ne: req.usuario._id }
    })
      .populate('participantes', 'nombre nombreUsuario fotoPerfil')
      .populate('ultimoMensaje', 'contenido tipo imagenUrl createdAt emisor')
      .sort({ ultimoMensajeFecha: -1, updatedAt: -1 })
      .lean();

    const base = process.env.URL_BASE || '';
    chats.forEach((c) => {
      c.participantes.forEach((p) => {
        p.fotoPerfilUrl = p.fotoPerfil ? `${base}/archivos/${p.fotoPerfil}` : '';
      });
      if (c.ultimoMensaje && c.ultimoMensaje.tipo === 'imagen' && c.ultimoMensaje.imagenUrl) {
        c.ultimoMensaje.imagenCompletaUrl = c.ultimoMensaje.imagenUrl.startsWith('http') ? c.ultimoMensaje.imagenUrl : `${base}/archivos/${c.ultimoMensaje.imagenUrl}`;
      }
      // 🔥 FIX: Fallback para chats antiguos
      c.estaArchivado = (c.archivadosPor || []).some(id => id.toString() === req.usuario._id.toString());
    });

    return exito(res, chats);
  } catch (err) { return next(err); }
}

async function archivarChat(req, res, next) {
  try {
    const chat = await Chat.findOne({ _id: req.params.id, participantes: req.usuario._id });
    if (!chat) return res.status(404).json({ ok: false, error: { mensaje: 'Chat no encontrado' }});

    // 🔥 FIX: Asegurar que el array exista
    if (!chat.archivadosPor) chat.archivadosPor = [];

    const yaArchivado = chat.archivadosPor.includes(req.usuario._id);
    if (yaArchivado) chat.archivadosPor.pull(req.usuario._id);
    else chat.archivadosPor.push(req.usuario._id);

    await chat.save();
    return exito(res, { archivado: !yaArchivado });
  } catch (err) { return next(err); }
}

async function eliminarChat(req, res, next) {
  try {
    const chat = await Chat.findOne({ _id: req.params.id, participantes: req.usuario._id });
    if (!chat) return res.status(404).json({ ok: false, error: { mensaje: 'Chat no encontrado' }});

    if (!chat.eliminadosPor) chat.eliminadosPor = [];

    if (!chat.eliminadosPor.includes(req.usuario._id)) {
      chat.eliminadosPor.push(req.usuario._id);
      await chat.save();
    }
    return exito(res, { eliminado: true });
  } catch (err) { return next(err); }
}

module.exports = { listarMisChats, archivarChat, eliminarChat };