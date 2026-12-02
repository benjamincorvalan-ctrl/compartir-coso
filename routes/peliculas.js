const express = require('express');
const Pelicula = require('../models/Pelicula');
const router = express.Router();

// GET /api/peliculas: consulta el catálogo real, no el arreglo del navegador.
router.get('/', async (req, res, next) => {
  try {
    const peliculas = await Pelicula.find().sort({ titulo: 1, anio: 1 }).lean();
    res.status(200).json(peliculas);
  } catch (error) { next(error); }
});

// GET /api/peliculas/shrek: consulta una película por su ID público.
router.get('/:id', async (req, res, next) => {
  try {
    if (!/^[a-z0-9-]+$/.test(req.params.id)) {
      return res.status(400).json({ error: 'Identificador inválido.' });
    }
    const pelicula = await Pelicula.findOne({ id: req.params.id }).lean();
    if (!pelicula) return res.status(404).json({ error: 'Película no encontrada.' });
    res.status(200).json(pelicula);
  } catch (error) { next(error); }
});

module.exports = router;
