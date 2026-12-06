const mongoose = require('mongoose');

const ChatEsquema = new mongoose.Schema(
  {
    participantes: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true }], validate: { validator: (v) => v.length === 2, message: 'El chat debe tener exactamente 2 participantes' }, index: true },
    claveUnica: { type: String, required: true, unique: true, index: true },
    ultimoMensaje: { type: mongoose.Schema.Types.ObjectId, ref: 'Mensaje', default: null },
    ultimoMensajeFecha: { type: Date, default: null },
    // 🔥 NUEVO: Control por usuario
    archivadosPor: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Usuario' }],
    eliminadosPor: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Usuario' }],
  },
  { timestamps: true, versionKey: false }
);

ChatEsquema.statics.generarClaveUnica = function (usuarioA, usuarioB) {
  return [usuarioA.toString(), usuarioB.toString()].sort().join(':');
};

ChatEsquema.pre('validate', async function () {
  if (this.participantes && this.participantes.length === 2) {
    this.claveUnica = this.constructor.generarClaveUnica(this.participantes[0], this.participantes[1]);
  }
});

module.exports = mongoose.model('Chat', ChatEsquema);