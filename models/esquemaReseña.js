
const mongoose = require('mongoose');

const esquemaResena = new mongoose.Schema(
  {
    usuarioId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Usuario',
      required: true
    },

    peliculaId: {
      type: String,
      required: true,
      trim: true,
      match: /^[a-z0-9-]+$/
    },

    texto: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000
    },

    puntuacion: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
      validate: {
        validator: Number.isInteger,
        message: 'La puntuación debe ser un entero entre 1 y 5.'
      }
    }
  },
  {
    collection: 'resenas',
    timestamps: true
  }
);

// Un usuario solo puede reseñar una película una vez.
esquemaResena.index(
  { usuarioId: 1, peliculaId: 1 },
  { unique: true }
);

module.exports = mongoose.model('Resena', esquemaResena);
