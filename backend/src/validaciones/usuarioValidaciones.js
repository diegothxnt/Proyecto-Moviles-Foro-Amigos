const { body, param } = require('express-validator');

const reglaNombre = (obligatorio = false) => {
  const cadena = body('nombre').trim().isLength({ min: 2, max: 40 }).withMessage('Nombre entre 2 y 40 caracteres').matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/).withMessage('El nombre solo puede contener letras y espacios');
  return obligatorio ? cadena : cadena.optional();
};

const reglaBiografia = () => body('biografia').optional().trim().isLength({ max: 250 }).withMessage('Máximo 250 caracteres');
const reglaCiudad = () => body('ciudad').optional().trim().isLength({ max: 80 }).withMessage('Máximo 80 caracteres');
const reglaEdad = () => body('edad').optional().isInt({ min: 18, max: 120 }).withMessage('Edad entre 18 y 120').toInt();
const reglaGenero = () => body('genero').optional().isIn(['masculino', 'femenino', 'otro', 'prefiero_no_decir']).withMessage('Género inválido');

const reglaIntereses = () => [
  body('intereses').optional().isArray({ max: 5 }).withMessage('Máximo 5 intereses'),
  body('intereses.*').optional().isString().trim().isLength({ min: 1, max: 20 }).withMessage('Cada interés debe tener entre 1 y 20 caracteres'),
];

const validarActualizarPerfil = [reglaNombre(false), reglaBiografia(), reglaCiudad(), reglaEdad(), reglaGenero(), ...reglaIntereses()];
const validarReemplazarPerfil = [reglaNombre(true), reglaBiografia(), reglaCiudad(), reglaEdad(), reglaGenero(), ...reglaIntereses()];
const validarParametroId = [param('id').isMongoId().withMessage('ID inválido')];

module.exports = { validarActualizarPerfil, validarReemplazarPerfil, validarParametroId };