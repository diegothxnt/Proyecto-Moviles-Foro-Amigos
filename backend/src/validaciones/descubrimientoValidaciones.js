// =========================================================
// Validaciones para el módulo de descubrimiento (swipe).
// - GET  /descubrimiento        → filtros opcionales + paginación
// - POST /descubrimiento/decidir → receptorId + tipo
// - Sanitiza strings, convierte tipos, valida enum.
// =========================================================
const { body, query } = require('express-validator');

// ---------- Listado de candidatos ----------
const validarListadoDescubrimiento = [
  query('pagina')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Página debe ser >= 1')
    .toInt(),

  query('limite')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Límite entre 1 y 50')
    .toInt(),

  query('ciudad')
    .optional()
    .trim()
    .isLength({ max: 80 })
    .withMessage('Ciudad máximo 80 caracteres')
    .escape(),

  query('genero')
    .optional()
    .isIn(['masculino', 'femenino', 'otro', 'prefiero_no_decir'])
    .withMessage('Género inválido'),

  query('edadMin')
    .optional()
    .isInt({ min: 18, max: 120 })
    .withMessage('edadMin debe ser entre 18 y 120')
    .toInt(),

  query('edadMax')
    .optional()
    .isInt({ min: 18, max: 120 })
    .withMessage('edadMax debe ser entre 18 y 120')
    .toInt(),

  // Validación cruzada: edadMin no puede ser mayor que edadMax
  query('edadMin').custom((valor, { req }) => {
    const { edadMax } = req.query;
    if (valor !== undefined && edadMax !== undefined && valor > edadMax) {
      throw new Error('edadMin no puede ser mayor que edadMax');
    }
    return true;
  }),
];

// ---------- Registrar decisión ----------
const validarDecision = [
  body('receptorId')
    .notEmpty()
    .withMessage('receptorId es obligatorio')
    .isMongoId()
    .withMessage('receptorId inválido'),

  body('tipo')
    .notEmpty()
    .withMessage('tipo es obligatorio')
    .isIn(['aceptar', 'rechazar'])
    .withMessage('tipo debe ser "aceptar" o "rechazar"'),
];

module.exports = { validarListadoDescubrimiento, validarDecision };