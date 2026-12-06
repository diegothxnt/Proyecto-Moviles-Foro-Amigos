const { Router } = require('express');
const { verificarToken } = require('../intermediarios/autenticacion');
const ctrl = require('../controladores/chatControlador');
const router = Router();

router.use(verificarToken);
router.get('/', ctrl.listarMisChats);
router.patch('/:id/archivar', ctrl.archivarChat); // 🔥 NUEVO
router.delete('/:id', ctrl.eliminarChat);       // 🔥 NUEVO

module.exports = router;