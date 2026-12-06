// =========================================================
// Helpers de respuesta — cumplen el CONTRATO DE API
// Formato éxito:  { ok: true,  datos, ...extra }
// Formato error:  { ok: false, error: { codigo, mensaje, detalles } }
// =========================================================

/**
 * Respuesta exitosa 200.
 * @param {import('express').Response} res
 * @param {*} datos           Payload principal (objeto o array)
 * @param {object} [extra]    Datos adicionales (ej: { paginacion })
 */
function exito(res, datos, extra = {}) {
  return res.status(200).json({ ok: true, datos, ...extra });
}

/**
 * Respuesta exitosa 201 (recurso creado).
 * @param {import('express').Response} res
 * @param {*} datos
 * @param {object} [extra]
 */
function creado(res, datos, extra = {}) {
  return res.status(201).json({ ok: true, datos, ...extra });
}

/**
 * Respuesta sin contenido (204) — para DELETE.
 * @param {import('express').Response} res
 */
function sinContenido(res) {
  return res.status(204).send();
}

/**
 * Respuesta de error estandarizada.
 * @param {import('express').Response} res
 * @param {number} status                 Código HTTP (400, 401, 403, 404, 409, 500…)
 * @param {string} codigo                 Código de negocio (VALIDACION, NO_AUTENTICADO…)
 * @param {string} mensaje                Mensaje legible
 * @param {Array<{campo:string,mensaje:string}>} [detalles]  Errores por campo
 */
function error(res, status, codigo, mensaje, detalles = []) {
  return res.status(status).json({
    ok: false,
    error: { codigo, mensaje, detalles },
  });
}

module.exports = { exito, creado, sinContenido, error };