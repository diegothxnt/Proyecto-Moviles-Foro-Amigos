// =========================================================
// Utilidades para formatear fechas como en Telegram
// =========================================================

const MESES = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];

/** "14:30" */
export function formatearHora(fecha) {
  const d = new Date(fecha);
  return `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
}

/** "14:30" o "Ayer" o "12 dic" */
export function formatearListaChats(fecha) {
  if (!fecha) return '';
  const d = new Date(fecha);
  const ahora = new Date();
  const hoy = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
  const ayer = new Date(hoy); ayer.setDate(ayer.getDate() - 1);
  const fechaDia = new Date(d.getFullYear(), d.getMonth(), d.getDate());

  if (fechaDia.getTime() === hoy.getTime()) return formatearHora(fecha);
  if (fechaDia.getTime() === ayer.getTime()) return 'Ayer';
  return `${d.getDate()} ${MESES[d.getMonth()]}`;
}

/** Separadores de día dentro de la conversación */
export function formatearSeparadorDia(fecha) {
  const d = new Date(fecha);
  const ahora = new Date();
  const hoy = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
  const fechaDia = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diff = (hoy - fechaDia) / (1000*60*60*24);

  if (diff === 0) return 'Hoy';
  if (diff === 1) return 'Ayer';
  return `${d.getDate()} ${MESES[d.getMonth()]} ${d.getFullYear()}`;
}

export function mismosDia(a, b) {
  const da = new Date(a);
  const db = new Date(b);
  return da.getFullYear() === db.getFullYear()
    && da.getMonth() === db.getMonth()
    && da.getDate() === db.getDate();
}