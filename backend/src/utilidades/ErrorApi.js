// =========================================================
// ErrorApi
// Error de negocio con status HTTP y código de contrato.
// El manejadorErroresGlobal lo reconoce por sus propiedades
// `status` y `codigo` (ver src/intermediarios/manejoErrores.js).
//
// Uso:
//   throw new ErrorApi(404, 'NO_ENCONTRADO', 'Usuario no encontrado');
//   throw new ErrorApi(409, 'CONFLICTO', 'Datos ya registrados', [
//     { campo: 'correo', mensaje: 'Este correo ya está registrado' }
//   ]);
// =========================================================
class ErrorApi extends Error {
  constructor(status, codigo, mensaje, detalles = []) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.status = status;
    this.codigo = codigo;
    this.detalles = detalles;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = ErrorApi;