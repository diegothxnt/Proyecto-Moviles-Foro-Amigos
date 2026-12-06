const mongoose = require('mongoose');
const Usuario = require('../modelos/Usuario');
const Decision = require('../modelos/Decision');
const Chat = require('../modelos/Chat');
const ErrorApi = require('../utilidades/ErrorApi');

const GENEROS = ['masculino', 'femenino', 'otro', 'prefiero_no_decir'];
const oid = (id) => mongoose.Types.ObjectId.isValid(id) ? new mongoose.Types.ObjectId(id) : id;

async function obtenerCandidatos(usuarioId, filtros, paginacion) {
  const usuarioObjectId = oid(usuarioId);
  const usuarioActual = await Usuario.findById(usuarioObjectId).select('bloqueados').lean();

  // 🔥 FIX: Fallback por si el usuario es antiguo y no tiene el array
  const bloqueados = usuarioActual?.bloqueados || [];

  const yaDecididos = await Decision.find({ emisor: usuarioObjectId }).distinct('receptor');
  const meDieronLike = await Decision.find({ receptor: usuarioObjectId, tipo: 'aceptar' }).distinct('emisor');

  const filtro = {
    _id: { $nin: [usuarioObjectId, ...yaDecididos.map(oid), ...meDieronLike.map(oid), ...bloqueados.map(oid)] },
    activo: true,
  };

  if (filtros.ciudad && String(filtros.ciudad).trim()) filtro.ciudad = String(filtros.ciudad).trim();
  if (filtros.genero && GENEROS.includes(filtros.genero)) filtro.genero = filtros.genero;
  if (filtros.edadMin !== undefined || filtros.edadMax !== undefined) {
    filtro.edad = {};
    if (filtros.edadMin !== undefined) filtro.edad.$gte = filtros.edadMin;
    if (filtros.edadMax !== undefined) filtro.edad.$lte = filtros.edadMax;
  }

  const pagina = Math.max(1, parseInt(paginacion.pagina, 10) || 1);
  const limite = Math.min(50, Math.max(1, parseInt(paginacion.limite, 10) || 20));
  const saltar = (pagina - 1) * limite;

  const [datos, total] = await Promise.all([
    Usuario.find(filtro).sort({ ultimaConexion: -1 }).skip(saltar).limit(limite),
    Usuario.countDocuments(filtro),
  ]);

  return { datos, paginacion: { pagina, limite, total, hayMas: saltar + datos.length < total } };
}

async function obtenerSolicitudes(usuarioId) {
  const usuarioObjectId = oid(usuarioId);
  const usuarioActual = await Usuario.findById(usuarioObjectId).select('bloqueados').lean();

  const meDieronLike = await Decision.find({ receptor: usuarioObjectId, tipo: 'aceptar' })
    .sort({ createdAt: -1 })
    .populate('emisor', 'nombre nombreUsuario edad ciudad biografia intereses fotoPerfil activo bloqueados')
    .lean();
  
  const yaDecididos = await Decision.find({ emisor: usuarioObjectId }).distinct('receptor');
  const yaDecididosSet = new Set(yaDecididos.map(String));
  
  // 🔥 FIX: Fallback aquí también
  const bloqueadosSet = new Set((usuarioActual?.bloqueados || []).map(String));

  const base = process.env.URL_BASE || '';
  const solicitudes = meDieronLike
    .filter((d) => d.emisor && d.emisor.activo)
    .filter((d) => !yaDecididosSet.has(String(d.emisor._id)))
    .filter((d) => !bloqueadosSet.has(String(d.emisor._id)))
    .map((d) => ({ ...d.emisor, fotoPerfilUrl: d.emisor.fotoPerfil ? `${base}/archivos/${d.emisor.fotoPerfil}` : '' }));

  return { datos: solicitudes, total: solicitudes.length };
}

async function registrarDecision(emisorId, receptorId, tipo) {
  if (emisorId.toString() === receptorId.toString()) throw new ErrorApi(400, 'VALIDACION', 'No puedes decidir sobre ti mismo');

  const receptor = await Usuario.findById(receptorId).select('activo');
  if (!receptor) throw new ErrorApi(404, 'NO_ENCONTRADO', 'Usuario no encontrado');
  if (!receptor.activo) throw new ErrorApi(400, 'VALIDACION', 'El usuario no está disponible');

  let decision;
  try {
    decision = await Decision.create({ emisor: emisorId, receptor: receptorId, tipo });
  } catch (err) {
    if (err.code === 11000) throw new ErrorApi(409, 'CONFLICTO', 'Ya has decidido sobre este usuario');
    throw err;
  }

  if (tipo !== 'aceptar') return { amistad: false, decision };

  const hayAmistad = await Decision.hayAmistadMutua(emisorId, receptorId);
  if (!hayAmistad) return { amistad: false, decision };

  const claveUnica = Chat.generarClaveUnica(emisorId, receptorId);
  let chat;
  try {
    chat = await Chat.findOneAndUpdate({ claveUnica }, { $setOnInsert: { participantes: [emisorId, receptorId], claveUnica } }, { new: true, upsert: true });
  } catch (err) {
    if (err.code === 11000) chat = await Chat.findOne({ claveUnica });
    else throw err;
  }

  return { amistad: true, decision, chat };
}

module.exports = { obtenerCandidatos, obtenerSolicitudes, registrarDecision };