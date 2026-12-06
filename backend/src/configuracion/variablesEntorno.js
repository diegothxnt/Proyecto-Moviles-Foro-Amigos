const requeridas = ['PUERTO', 'MONGO_URI', 'JWT_SECRETO', 'JWT_EXPIRA', 'URL_BASE'];

function validarVariables() {
  const faltantes = requeridas.filter((v) => !process.env[v]);
  if (faltantes.length > 0) {
    throw new Error(`Faltan variables de entorno: ${faltantes.join(', ')}`);
  }
}

module.exports = { validarVariables };