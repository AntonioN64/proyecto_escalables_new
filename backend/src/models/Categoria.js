const mongoose = require('mongoose');

const categoriaSchema = new mongoose.Schema(
  {
    clave: {
      type: String,
      required: [true, 'La clave es obligatoria'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^[a-z0-9]+(-[a-z0-9]+)*$/, 'La clave debe ir en minúsculas y con guiones, por ejemplo objetos-cotidianos'],
    },
    nombre: {
      type: String,
      required: [true, 'El nombre es obligatorio'],
      unique: true,
      trim: true,
    },
    descripcion: {
      type: String,
      trim: true,
      maxlength: [200, 'La descripción debe tener máximo 200 caracteres'],
    },
    activa: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Categoria', categoriaSchema);
