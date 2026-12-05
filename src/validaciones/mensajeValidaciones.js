const { body, param, query } = require('express-validator');

const validarParametroChatId = [param('chatId').isMongoId().withMessage('chatId inválido')];

const validarHistorial = [
  param('chatId').isMongoId().withMessage('chatId inválido'),
  query('limite').optional().isInt({ min: 1, max: 100 }).withMessage('Límite entre 1 y 100').toInt(),
  query('antes').optional().isISO8601().withMessage('antes debe ser una fecha ISO 8601'),
];

const validarMensajeTexto = [
  param('chatId').isMongoId().withMessage('chatId inválido'),
  body('contenido').trim().isLength({ min: 1, max: 1000 }).withMessage('Mensaje entre 1 y 1000 caracteres'),
];

module.exports = { validarParametroChatId, validarHistorial, validarMensajeTexto };