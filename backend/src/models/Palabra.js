const mongoose = require('mongoose');
const normalizar = require('../utils/normalizar');

const palabraSchema = new mongoose.Schema(
  {
    termino: {
      type: String,
      required: [true, 'El término es obligatorio'],
      unique: true,
      set: normalizar, 
      match: [/^[A-ZÑ]{5}$/, 'El término debe tener exactamente 5 letras'],
    },
    normalizada: { type: String, required: true, index: true },
    definicion: {
      type: String,
      required: [true, 'La definición es obligatoria'],
      trim: true,
      maxlength: [300, 'La definición debe tener máximo 300 caracteres'],
    },
    dato: {
      type: String,
      trim: true,
      maxlength: [300, 'El dato curioso debe tener máximo 300 caracteres'],
    },
    categoria: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Categoria',
      required: [true, 'La categoría es obligatoria'],
      index: true,
    },
    activa: { type: Boolean, default: true },
    vecesUsada: { type: Number, default: 0 },
    ultimoUso: { type: Date, default: null },
    propuestaPor: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', default: null },
  },
  { timestamps: true }
);

palabraSchema.pre('validate', function () {
  if (this.termino) {
    this.normalizada = normalizar(this.termino);
  }
});

module.exports = mongoose.model('Palabra', palabraSchema);
