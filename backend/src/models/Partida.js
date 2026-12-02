const mongoose = require('mongoose');

const intentoSchema = new mongoose.Schema(
  {
    palabra: { type: String, required: true },
    resultado: {
      type: [{ type: String, enum: ['correcta', 'presente', 'ausente'] }],
      validate: {
        validator: (arr) => arr.length === 5,
        message: 'Cada resultado debe tener 5 valores',
      },
    },
  },
  { _id: false }
);

const partidaSchema = new mongoose.Schema(
  {
    usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
    reto: { type: mongoose.Schema.Types.ObjectId, ref: 'Reto', required: true },
    intentos: {
      type: [intentoSchema],
      validate: {
        validator: (arr) => arr.length <= 6,
        message: 'Una partida tiene máximo 6 intentos',
      },
    },
    ganada: { type: Boolean, default: false },
    numIntentos: { type: Number, min: 0, max: 6, default: 0 },
    puntos: { type: Number, default: 0 },
    esArchivo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

partidaSchema.index({ usuario: 1, reto: 1 }, { unique: true });

module.exports = mongoose.model('Partida', partidaSchema);
