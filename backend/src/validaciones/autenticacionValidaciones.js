const { body } = require('express-validator');

const validarRegistro = [
  body('nombre').trim().isLength({ min: 2, max: 40 }).withMessage('Nombre entre 2 y 40 caracteres').matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/).withMessage('El nombre solo puede contener letras y espacios'),
  body('nombreUsuario').trim().toLowerCase().isLength({ min: 3, max: 30 }).withMessage('Usuario entre 3 y 30 caracteres').matches(/^[a-z0-9_.]+$/).withMessage('Solo letras, números, punto y guion bajo'),
  body('correo').trim().isEmail().withMessage('Correo inválido').normalizeEmail(),
  body('contrasena').isLength({ min: 8, max: 100 }).withMessage('Mínimo 8 caracteres').matches(/[A-Z]/).withMessage('Debe tener al menos una mayúscula').matches(/[a-z]/).withMessage('Debe tener al menos una minúscula').matches(/[0-9]/).withMessage('Debe tener al menos un número').matches(/[^A-Za-z0-9]/).withMessage('Debe tener al menos un símbolo'),
  body('edad').optional().isInt({ min: 18, max: 120 }).withMessage('Edad entre 18 y 120').toInt(),
  body('genero').optional().isIn(['masculino', 'femenino', 'otro', 'prefiero_no_decir']).withMessage('Género inválido'),
  body('biografia').optional().trim().isLength({ max: 250 }).withMessage('Máximo 250 caracteres'),
];

const validarInicioSesion = [
  body('correo').trim().isEmail().withMessage('Correo inválido').normalizeEmail(),
  body('contrasena').notEmpty().withMessage('Contraseña requerida'),
];

module.exports = { validarRegistro, validarInicioSesion };