// =========================================================
// Rutas de mensajes.
// - Todas requieren JWT.
// - Validaciones viven en src/validaciones/.
// =========================================================
const { Router } = require('express');
const { verificarToken } = require('../intermediarios/autenticacion');
const { validarEntrada } = require('../intermediarios/manejoErrores');
const { subirImagen } = require('../intermediarios/subirArchivo');
const {
  validarHistorial,
  validarMensajeTexto,
  validarParametroChatId,
} = require('../validaciones/mensajeValidaciones');
const ctrl = require('../controladores/mensajeControlador');

const router = Router();

router.use(verificarToken);

// GET /api/v1/mensajes/:chatId?antes=...&limite=...
router.get('/:chatId', validarHistorial, validarEntrada, ctrl.listarHistorial);

// POST /api/v1/mensajes/:chatId
router.post('/:chatId', validarMensajeTexto, validarEntrada, ctrl.enviarTexto);

// POST /api/v1/mensajes/:chatId/imagen  (multipart: campo "imagen")
router.post(
  '/:chatId/imagen',
  validarParametroChatId,
  validarEntrada,
  subirImagen.single('imagen'),
  ctrl.enviarImagen
);

// PATCH /api/v1/mensajes/:chatId/leer
router.patch(
  '/:chatId/leer',
  validarParametroChatId,
  validarEntrada,
  ctrl.marcarLeidos
);

module.exports = router;