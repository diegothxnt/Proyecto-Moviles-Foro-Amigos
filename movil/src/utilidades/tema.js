// =========================================================
// Sistema de diseño — Paleta Navy / Black (sin morado)
// =========================================================
export const temaClaro = {
  nombre: 'claro',
  colores: {
    primario: '#2563EB',
    primarioHover: '#1D4ED8',
    primarioSuave: 'rgba(37, 99, 235, 0.12)',
    fondo: '#F8FAFC',
    tarjeta: '#FFFFFF',
    tarjetaBorder: 'rgba(0, 0, 0, 0.06)',
    textoPrincipal: '#0F172A',
    textoSecundario: '#64748B',
    borde: '#E2E8F0',
    inputFondo: '#F1F5F9',
    inputBorde: '#E2E8F0',
    inputBordeFocus: 'rgba(37, 99, 235, 0.5)',
    exito: '#10B981',
    error: '#EF4444',
    errorTexto: '#DC2626',
    errorFondo: 'rgba(239, 68, 68, 0.1)',
    gradienteInicio: '#1E3A8A',
    gradienteMedio: '#2563EB',
    gradienteFin: '#3B82F6',
    gradienteBotonInicio: '#2563EB',
    gradienteBotonFin: '#1E3A8A',
    burbujaEntrante: '#FFFFFF',
    burbujaSaliente: '#2563EB',
    textoSecundarioSaliente: 'rgba(255,255,255,0.75)',
    acento: '#2563EB',
    acentoSuave: 'rgba(37, 99, 235, 0.12)',
    overlay: 'rgba(0,0,0,0.5)',
  },
  tipografia: {
    familia: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    tituloPrincipal: { fontSize: 28, fontWeight: '700', lineHeight: 34 },
    subtitulo: { fontSize: 15, fontWeight: '500', lineHeight: 20 },
    cuerpo: { fontSize: 15, fontWeight: '400', lineHeight: 20 },
    auxiliar: { fontSize: 12, fontWeight: '400', lineHeight: 16 },
    mensaje: 15,
    nombreRemitente: 14,
    hora: 11,
  },
  geometria: {
    radioInput: 12,
    radioBoton: 12,
    radioTarjeta: 24,
    radioChip: 9999,
    alturaInput: 52,
    alturaBoton: 52,
    paddingTarjeta: 24,
    separacionCampos: 14,
    radioBurbuja: 16,
    radioCola: 4,
    paddingBurbuja: { paddingTop: 8, paddingBottom: 6, paddingLeft: 12, paddingRight: 12 },
    anchoMaxBurbuja: '85%',
    alturaMinInput: 48,
  },
};

export const temaOscuro = {
  nombre: 'oscuro',
  colores: {
    // ═══════════ PALETA NAVY / BLACK ═══════════
    // Acento azul royal
    primario: '#3B82F6',
    primarioHover: '#2563EB',
    primarioSuave: 'rgba(59, 130, 246, 0.15)',

    // Fondos
    fondo: '#0A0E17',                // Negro azulado profundo
    tarjeta: '#121C2E',              // Azul marino muy oscuro
    tarjetaBorder: 'rgba(59, 130, 246, 0.15)',

    // Texto
    textoPrincipal: '#F8FAFC',       // Blanco puro/grisáceo
    textoSecundario: '#94A3B8',      // Gris azulado

    // Bordes
    borde: 'rgba(59, 130, 246, 0.2)',

    // Inputs
    inputFondo: '#1E293B',
    inputBorde: 'rgba(59, 130, 246, 0.25)',
    inputBordeFocus: 'rgba(59, 130, 246, 0.8)',

    // Estados
    exito: '#10B981',
    error: '#EF4444',
    errorTexto: '#FCA5A5',
    errorFondo: 'rgba(239, 68, 68, 0.12)',

    // Gradiente de fondo
    gradienteInicio: '#0A0E17',
    gradienteMedio: '#111827',
    gradienteFin: '#1E3A8A',

    // Gradiente del botón
    gradienteBotonInicio: '#2563EB',
    gradienteBotonFin: '#1E3A8A',

    // Burbujas de chat
    burbujaEntrante: '#1E293B',
    burbujaSaliente: '#1D4ED8',
    textoSecundarioSaliente: 'rgba(255, 255, 255, 0.85)',

    // Alias
    acento: '#3B82F6',
    acentoSuave: 'rgba(59, 130, 246, 0.15)',
    overlay: 'rgba(0, 0, 0, 0.8)',
  },
  tipografia: temaClaro.tipografia,
  geometria: temaClaro.geometria,
};