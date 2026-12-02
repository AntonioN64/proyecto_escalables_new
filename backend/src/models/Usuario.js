const mongoose = require('mongoose');

const usuarioSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'El nombre de usuario es obligatorio'],
      unique: true,
      trim: true,
      lowercase: true,
      minlength: [3, 'El nombre de usuario debe tener al menos 3 caracteres'],
      maxlength: [20, 'El nombre de usuario debe tener máximo 20 caracteres'],
      match: [/^[a-z0-9_.]+$/, 'El nombre de usuario solo puede tener letras, números, punto y guion bajo'],
    },
    email: {
      type: String,
      required: [true, 'El correo es obligatorio'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'El correo no tiene un formato válido'],
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    rol: {
      type: String,
      enum: { values: ['usuario', 'admin'], message: 'El rol debe ser usuario o admin' },
      default: 'usuario',
    },
    rachaActual: { type: Number, default: 0, min: 0 },
    rachaMaxima: { type: Number, default: 0, min: 0 },
    puntos: { type: Number, default: 0, min: 0 },
    ultimaFechaJugada: { type: Date, default: null },
    logros: [
      {
        _id: false,
        logro: { type: mongoose.Schema.Types.ObjectId, ref: 'Logro' },
        fecha: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

usuarioSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.passwordHash;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Usuario', usuarioSchema);
