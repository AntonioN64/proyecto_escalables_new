const mongoose = require('mongoose');

const logroSchema = new mongoose.Schema(
  {
    clave: { type: String, required: [true, 'La clave es obligatoria'], unique: true, trim: true },
    nombre: { type: String, required: [true, 'El nombre es obligatorio'], trim: true },
    descripcion: {
      type: String,
      trim: true,
      maxlength: [200, 'La descripción debe tener máximo 200 caracteres'],
    },
    tipo: {
      type: String,
      required: [true, 'El tipo es obligatorio'],
      enum: {
        values: ['racha', 'intentos', 'categorias', 'propuestas'],
        message: 'El tipo debe ser racha, intentos, categorias o propuestas',
      },
    },
    meta: {
      type: Number,
      required: [true, 'La meta es obligatoria'],
      min: [1, 'La meta debe ser al menos 1'],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Logro', logroSchema);
