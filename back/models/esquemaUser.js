const mongoose = require('mongoose');

const esquemaUsuario = new mongoose.Schema(
  {
    usuario: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 6,
      maxlength: 20
    },
    correo: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    passwordHash: {
      type: String,
      required: true,
      select: false
    },
    fechaNacimiento: {
      type: Date,
      required: true
    },
    descripcion: {
      type: String,
      trim: true,
      maxlength: 150,
      default: ''
    },
    favoritos: {
      type: [{
        type: String,
        trim: true,
        match: /^[a-z0-9-]+$/
      }],
      default: []
    },
    rol: {
      type: String,
      enum: ['usuario', 'admin'],
      default: 'usuario',
      required: true
    }
  },
  {
    collection: 'usuarios',
    timestamps: true,
    toJSON: {
      transform(_documento, resultado) {
        delete resultado.passwordHash;
        delete resultado.__v;
        return resultado;
      }
    }
  }
);

module.exports = mongoose.model('Usuario', esquemaUsuario);