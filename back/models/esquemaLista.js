const mongoose = require('mongoose');

const esquemaLista = new mongoose.Schema(
  {
    usuarioId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Usuario',
      required: true,
      index: true
    },

    nombre: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50
    },

    descripcion: {
      type: String,
      trim: true,
      maxlength: 200,
      default: ''
    },

    peliculas: {
      type: [{
        type: String,
        trim: true,
        match: /^[a-z0-9-]+$/
      }],
      default: []
    },

    publica: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Lista', esquemaLista);