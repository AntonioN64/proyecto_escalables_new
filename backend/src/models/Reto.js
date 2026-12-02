const mongoose = require('mongoose');
const { normalizarFecha } = require('../utils/fechas');

const retoSchema = new mongoose.Schema(
  {
    numero: {
      type: Number,
      required: [true, 'El número de reto es obligatorio'],
      unique: true,
      min: [1, 'El número de reto empieza en 1'],
    },
    fecha: {
      type: Date,
      required: [true, 'La fecha es obligatoria'],
      unique: true, 
      set: normalizarFecha,
    },
    palabra: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Palabra',
      required: [true, 'La palabra es obligatoria'],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Reto', retoSchema);
