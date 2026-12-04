const mongoose = require('mongoose');

// Conservamos los nombres de campos e identificadores del catálogo existente.
// MongoDB genera además un _id propio para cada documento.
const esquemaPelicula = new mongoose.Schema({
  id: { type: String, required: true, unique: true, trim: true,
    match: /^[a-z0-9-]+$/ },
  url: { type: String, required: true },
  titulo: { type: String, required: true, trim: true },
  anio: { type: Number, required: true, min: 1888, max: 2100,
    validate: Number.isInteger },
  generos: { type: [String], required: true,
    validate: v => v.length > 0 && v.every(g => typeof g === 'string' && g.trim().length > 0) },
  edad: { type: Number, required: true, min: 0, max: 18,
    validate: Number.isInteger },
  poster: { type: String, required: true },
  trailer: { type: String, required: true },
  imdb: { type: String, required: true },
  sinopsis: { type: String, required: true, trim: true }
}, { collection: 'peliculas', timestamps: true, id: false });

module.exports = mongoose.model('Pelicula', esquemaPelicula);
