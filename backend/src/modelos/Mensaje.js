const mongoose = require('mongoose');

const MensajeEsquema = new mongoose.Schema(
  {
    chat: { type: mongoose.Schema.Types.ObjectId, ref: 'Chat', required: true, index: true },
    emisor: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true, index: true },
    tipo: { type: String, enum: { values: ['texto', 'imagen'], message: 'Tipo de mensaje inválido' }, default: 'texto' },
    contenido: { type: String, trim: true, maxlength: [1000, 'Máximo 1000 caracteres'], default: '' },
    imagenUrl: { type: String, default: '' },
    leidoPor: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Usuario' }],
  },
  { timestamps: true, versionKey: false, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

MensajeEsquema.index({ chat: 1, createdAt: -1 });

MensajeEsquema.pre('validate', async function () {
  if (this.tipo === 'texto' && !this.contenido) {
    throw new Error('El mensaje de texto no puede estar vacío');
  }
  if (this.tipo === 'imagen' && !this.imagenUrl) {
    throw new Error('La imagen es obligatoria en mensajes de tipo imagen');
  }
});

MensajeEsquema.virtual('imagenCompletaUrl').get(function () {
  if (!this.imagenUrl) return '';
  if (this.imagenUrl.startsWith('http')) return this.imagenUrl; // 🔥 NUEVO: Detecta si es de Cloudinary
  return `${process.env.URL_BASE || ''}/archivos/${this.imagenUrl}`;
});

module.exports = mongoose.model('Mensaje', MensajeEsquema);