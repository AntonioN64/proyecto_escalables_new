const mongoose = require('mongoose');
const normalizar = require('../utils/normalizar');

const propuestaSchema = new mongoose.Schema(
  {
    usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true, index: true },
    termino: {
      type: String,
      required: [true, 'El término es obligatorio'],
      set: normalizar,
      match: [/^[A-ZÑ]{5}$/, 'El término debe tener exactamente 5 letras'],
    },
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
    },
    estado: {
      type: String,
      enum: ['pendiente', 'aprobada', 'rechazada'],
      default: 'pendiente',
    },
    comentarioAdmin: {
      type: String,
      trim: true,
      maxlength: [300, 'El comentario debe tener máximo 300 caracteres'],
    },
    revisadaPor: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', default: null },
    revisadaEn: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Propuesta', propuestaSchema);
