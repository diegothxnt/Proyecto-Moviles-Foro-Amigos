const { exito, sinContenido } = require('../utilidades/respuestas');
const usuarioServicio = require('../servicios/usuarioServicio');
const Usuario = require('../modelos/Usuario');

async function obtenerPerfil(req, res) { return exito(res, req.usuario); }

async function obtenerPerfilPorId(req, res, next) {
  try {
    const usuario = await usuarioServicio.obtenerPorId(req.params.id);
    return exito(res, usuario);
  } catch (err) { return next(err); }
}

async function actualizarPerfil(req, res, next) {
  try {
    const { nombre, biografia, ciudad, intereses, genero, edad } = req.body;
    const cambios = { nombre, biografia, ciudad, intereses, genero, edad };
    Object.keys(cambios).forEach((k) => { if (cambios[k] === undefined) delete cambios[k]; });
    const actualizado = await usuarioServicio.actualizarParcial(req.usuario._id, cambios);
    return exito(res, actualizado);
  } catch (err) { return next(err); }
}

async function reemplazarPerfil(req, res, next) {
  try {
    const { nombre, biografia, ciudad, intereses, genero, edad } = req.body;
    const actualizado = await usuarioServicio.reemplazarPerfil(req.usuario._id, { nombre, biografia, ciudad, intereses, genero, edad });
    return exito(res, actualizado);
  } catch (err) { return next(err); }
}

async function actualizarFoto(req, res, next) {
  try {
    const usuario = await usuarioServicio.actualizarFoto(req.usuario, req.file);
    return exito(res, usuario);
  } catch (err) { return next(err); }
}

async function eliminarFoto(req, res, next) {
  try {
    const usuario = await usuarioServicio.eliminarFoto(req.usuario);
    return exito(res, usuario);
  } catch (err) { return next(err); }
}

async function eliminarCuenta(req, res, next) {
  try {
    await usuarioServicio.desactivarCuenta(req.usuario);
    return sinContenido(res);
  } catch (err) { return next(err); }
}

// 🔥 NUEVO: Bloquear / Desbloquear
async function alternarBloqueo(req, res, next) {
  try {
    const miId = req.usuario._id;
    const otroId = req.params.id;

    if (miId.toString() === otroId) return res.status(400).json({ ok: false, error: { mensaje: 'No puedes bloquearte a ti mismo' }});

    const yo = await Usuario.findById(miId);
    const yaBloqueado = yo.bloqueados.includes(otroId);

    if (yaBloqueado) yo.bloqueados.pull(otroId);
    else yo.bloqueados.push(otroId);

    await yo.save();
    return exito(res, { bloqueado: !yaBloqueado });
  } catch (err) { return next(err); }
}

module.exports = {
  obtenerPerfil, obtenerPerfilPorId, actualizarPerfil, reemplazarPerfil,
  actualizarFoto, eliminarFoto, eliminarCuenta, alternarBloqueo
};