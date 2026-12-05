// =========================================================
// Rutas de autenticación (públicas)
// - Solo definen endpoints, middlewares y llamada al controlador.
// - Reglas de validación viven en src/validaciones/.
// =========================================================
const { Router } = require('express');
const { subirImagen } = require('../intermediarios/subirArchivo');
const { validarEntrada } = require('../intermediarios/manejoErrores');
const {
  validarRegistro,
  validarInicioSesion,
} = require('../validaciones/autenticacionValidaciones');
const ctrl = require('../controladores/autenticacionControlador');

const router = Router();

// POST /api/v1/autenticacion/registro
router.post(
  '/registro',
  subirImagen.single('fotoPerfil'), // 1) subida de archivo
  validarRegistro,                   // 2) reglas de validación/sanitización
  validarEntrada,                    // 3) corta si hay errores
  ctrl.registro                      // 4) controlador
);

// POST /api/v1/autenticacion/inicio-sesion
router.post(
  '/inicio-sesion',
  validarInicioSesion,
  validarEntrada,
  ctrl.inicioSesion
);

module.exports = router;