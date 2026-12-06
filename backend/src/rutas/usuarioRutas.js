const { Router } = require('express');
const { verificarToken } = require('../intermediarios/autenticacion');
const { subirImagen } = require('../intermediarios/subirArchivo');
const { validarEntrada } = require('../intermediarios/manejoErrores');
const { validarActualizarPerfil, validarReemplazarPerfil, validarParametroId } = require('../validaciones/usuarioValidaciones');
const ctrl = require('../controladores/usuarioControlador');
const router = Router();

router.use(verificarToken);

router.get('/yo', ctrl.obtenerPerfil);
router.patch('/yo', validarActualizarPerfil, validarEntrada, ctrl.actualizarPerfil);
router.put('/yo', validarReemplazarPerfil, validarEntrada, ctrl.reemplazarPerfil);
router.put('/yo/foto', subirImagen.single('fotoPerfil'), ctrl.actualizarFoto);
router.delete('/yo/foto', ctrl.eliminarFoto);
router.delete('/yo', ctrl.eliminarCuenta);

// 🔥 NUEVO: Ruta de bloqueo
router.post('/:id/bloquear', validarParametroId, validarEntrada, ctrl.alternarBloqueo);

router.get('/:id', validarParametroId, validarEntrada, ctrl.obtenerPerfilPorId);

module.exports = router;