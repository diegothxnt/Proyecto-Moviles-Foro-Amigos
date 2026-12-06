const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UsuarioEsquema = new mongoose.Schema(
  {
    nombre: { type: String, required: [true, 'El nombre es obligatorio'], trim: true, minlength: [2, 'Mínimo 2 caracteres'], maxlength: [40, 'Máximo 40 caracteres'] },
    nombreUsuario: { type: String, required: [true, 'El nombre de usuario es obligatorio'], unique: true, trim: true, lowercase: true, minlength: [3, 'Mínimo 3 caracteres'], maxlength: [30, 'Máximo 30 caracteres'], match: [/^[a-z0-9_.]+$/, 'Solo letras, números, punto y guion bajo'] },
    correo: { type: String, required: [true, 'El correo es obligatorio'], unique: true, trim: true, lowercase: true, match: [/^\S+@\S+\.\S+$/, 'Correo inválido'] },
    contrasenaHash: { type: String, required: [true, 'La contraseña es obligatoria'], select: false },
    edad: { type: Number, min: [18, 'Debes tener al menos 18 años'], max: [120, 'Edad inválida'] },
    genero: { type: String, enum: { values: ['masculino', 'femenino', 'otro', 'prefiero_no_decir'], message: 'Género inválido' }, default: 'prefiero_no_decir' },
    biografia: { type: String, trim: true, maxlength: [250, 'Máximo 250 caracteres'], default: '' },
    intereses: {
      type: [String],
      default: [],
      validate: { validator: (v) => v.length <= 5, message: 'Máximo 5 intereses permitidos' },
    },
    ciudad: { type: String, trim: true, maxlength: [80, 'Máximo 80 caracteres'], default: '' },
    fotoPerfil: { type: String, default: '' },
    activo: { type: Boolean, default: true },
    ultimaConexion: { type: Date, default: Date.now },
    bloqueados: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Usuario' }],
  },
  { timestamps: true, versionKey: false, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

UsuarioEsquema.virtual('fotoPerfilUrl').get(function () {
  if (!this.fotoPerfil) return '';
  if (this.fotoPerfil.startsWith('http')) return this.fotoPerfil; // 🔥 NUEVO: Detecta si es de Cloudinary
  return `${process.env.URL_BASE || ''}/archivos/${this.fotoPerfil}`;
});

UsuarioEsquema.pre('save', async function () {
  if (!this.isModified('contrasenaHash')) return;
  const sal = await bcrypt.genSalt(10);
  this.contrasenaHash = await bcrypt.hash(this.contrasenaHash, sal);
});

UsuarioEsquema.methods.compararContrasena = function (contrasenaPlano) {
  return bcrypt.compare(contrasenaPlano, this.contrasenaHash);
};

UsuarioEsquema.methods.toJSON = function () {
  const obj = this.toObject({ virtuals: true });
  delete obj.contrasenaHash;
  return obj;
};

module.exports = mongoose.model('Usuario', UsuarioEsquema);