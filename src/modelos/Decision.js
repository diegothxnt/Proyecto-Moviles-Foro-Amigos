// =========================================================
// Modelo Decision (swipe: aceptar | rechazar)
// - Índice único compuesto (emisor, receptor)
// - Amistad = dos decisiones "aceptar" mutuas
// =========================================================
const mongoose = require('mongoose');

const DecisionEsquema = new mongoose.Schema(
  {
    emisor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Usuario',
      required: true,
      index: true,
    },
    receptor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Usuario',
      required: true,
      index: true,
    },
    tipo: {
      type: String,
      enum: {
        values: ['aceptar', 'rechazar'],
        message: 'Tipo de decisión inválido',
      },
      required: true,
    },
  },
  { timestamps: true, versionKey: false }
);

// Un usuario no puede emitir 2 decisiones sobre la misma persona
DecisionEsquema.index({ emisor: 1, receptor: 1 }, { unique: true });

// ---- Comprobar amistad mutua ----
DecisionEsquema.statics.hayAmistadMutua = async function (usuarioA, usuarioB) {
  const decisiones = await this.find({
    $or: [
      { emisor: usuarioA, receptor: usuarioB, tipo: 'aceptar' },
      { emisor: usuarioB, receptor: usuarioA, tipo: 'aceptar' },
    ],
  }).lean();
  return decisiones.length === 2;
};

// ---- IDs de usuarios ya decididos por un emisor (para excluir del swipe) ----
DecisionEsquema.statics.receptoresDe = function (emisorId) {
  return this.distinct('receptor', { emisor: emisorId });
};

module.exports = mongoose.model('Decision', DecisionEsquema);