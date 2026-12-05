// =========================================================
// Helper para eliminar archivos del disco
// (usado al reemplazar foto de perfil o eliminar cuenta)
// =========================================================
const path = require('path');
const fs = require('fs/promises');

const CARPETA = path.join(__dirname, '..', '..', 'archivosSubidos');

async function eliminarArchivo(nombreArchivo) {
  if (!nombreArchivo) return;
  try {
    await fs.unlink(path.join(CARPETA, nombreArchivo));
  } catch (err) {
    // ENOENT = el archivo no existía, no es crítico
    if (err.code !== 'ENOENT') {
      console.warn(
        `⚠️  No se pudo eliminar "${nombreArchivo}":`,
        err.message
      );
    }
  }
}

module.exports = { eliminarArchivo };