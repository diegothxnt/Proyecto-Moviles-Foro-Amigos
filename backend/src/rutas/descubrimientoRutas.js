const { Router } = require('express');
const { verificarToken } = require('../intermediarios/autenticacion');
const { validarEntrada } = require('../intermediarios/manejoErrores');
const {
  validarListadoDescubrimiento,
  validarDecision,
} = require('../validaciones/descubrimientoValidaciones');
const ctrl = require('../controladores/descubrimientoControlador');

const router = Router();
router.use(verificarToken);

// GET /api/v1/descubrimiento  → candidatos (caras nuevas)
router.get('/', validarListadoDescubrimiento, validarEntrada, ctrl.listarCandidatos);

// GET /api/v1/descubrimiento/solicitudes  → usuarios que me dieron like
router.get('/solicitudes', ctrl.listarSolicitudes);

// POST /api/v1/descubrimiento/decidir
router.post('/decidir', validarDecision, validarEntrada, ctrl.decidir);

module.exports = router;