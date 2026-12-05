// =========================================================
// Modelo Mensaje (texto | imagen)
// - Índice (chat, createdAt: -1)
// - Virtual imagenCompletaUrl
// - Mongoose 8: hooks async no reciben `next`
// =========================================================
const mongoose = require('mongoose');

const MensajeEsquema = new mongoose.Schema(
  {
    chat: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Chat',
      required: true,
      index: true,
    },
    emisor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Usuario',
      required: true,
      index: true,
    },
    tipo: {
      type: String,
      enum: {
        values: ['texto', 'imagen'],
        message: 'Tipo de mensaje inválido',
      },
      default: 'texto',
    },
    contenido: {
      type: String,
      trim: true,
      maxlength: [2000, 'Máximo 2000 caracteres'],
      default: '',
    },
    imagenUrl: {
      type: String,
      default: '',
    },
    leidoPor: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Usuario' }],
      default: [],
    },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Índice para historial paginado
MensajeEsquema.index({ chat: 1, createdAt: -1 });

// ---- Validación cruzada tipo/contenido (async sin `next`) ----
MensajeEsquema.pre('validate', async function () {
  if (this.tipo === 'texto' && !this.contenido) {
    throw new Error('El mensaje de texto no puede estar vacío');
  }
  if (this.tipo === 'imagen' && !this.imagenUrl) {
    throw new Error('La imagen es obligatoria en mensajes de tipo imagen');
  }
});

// ---- Virtual: URL pública de la imagen ----
MensajeEsquema.virtual('imagenCompletaUrl').get(function () {
  if (!this.imagenUrl) return '';
  if (this.imagenUrl.startsWith('http')) return this.imagenUrl;
  const base = process.env.URL_BASE || '';
  return `${base}/archivos/${this.imagenUrl}`;
});

module.exports = mongoose.model('Mensaje', MensajeEsquema);