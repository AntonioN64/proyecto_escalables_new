const mongoose = require('mongoose');
const normalizar = require('../utils/normalizar');

const diccionarioSchema = new mongoose.Schema({
  palabra: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    uppercase: true,
    match: [/^[A-ZÁÉÍÓÚÜÑ]{5}$/, 'La palabra debe tener 5 letras'],
  },
  normalizada: { type: String, required: true, index: true },
});

diccionarioSchema.pre('validate', function () {
  if (this.palabra) {
    this.normalizada = normalizar(this.palabra);
  }
});

module.exports = mongoose.model('DiccionarioValido', diccionarioSchema, 'diccionariovalido');
