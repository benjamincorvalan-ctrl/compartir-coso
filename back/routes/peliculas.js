const express = require('express');
const Pelicula = require('../models/Pelicula');
const Resena = require('../models/esquemaReseña');
const Lista = require('../models/esquemaLista');
const Usuario = require('../models/esquemaUser');
const requiereAutenticacion = require('../middleware/autenticacion');
const requiereAdmin = require('../middleware/autorizacion');
const router = express.Router();

// GET /api/peliculas/admin: consultar todo el catálogo (ADMIN).
router.get('/admin', requiereAutenticacion, requiereAdmin, async (req, res, next) => {
  try {
    const peliculas = await Pelicula.find()
      .sort({ titulo: 1, anio: 1 })
      .lean();

    return res.status(200).json({
      peliculas
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/peliculas/admin: crear una película (ADMIN).
router.post('/admin', requiereAutenticacion, requiereAdmin, async (req, res, next) => {
  try {
    const {
      id,
      url,
      titulo,
      anio,
      generos,
      edad,
      poster,
      trailer,
      imdb,
      sinopsis
    } = req.body;

    const nuevaPelicula = new Pelicula({
      id,
      url,
      titulo,
      anio,
      generos,
      edad,
      poster,
      trailer,
      imdb,
      sinopsis
    });

    await nuevaPelicula.save();

    return res.status(201).json({
      mensaje: 'Película creada correctamente.',
      pelicula: nuevaPelicula
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        error: 'Ya existe una película con ese identificador.'
      });
    }

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        error: 'Los datos de la película no son válidos.',
        detalles: Object.values(error.errors).map(err => err.message)
      });
    }

    next(error);
  }
});

// PATCH /api/peliculas/admin/:id: editar una película (ADMIN).
router.patch('/admin/:id', requiereAutenticacion, requiereAdmin, async (req, res, next) => {
  try {
    if (!/^[a-z0-9-]+$/.test(req.params.id)) {
      return res.status(400).json({
        error: 'Identificador de película inválido.'
      });
    }

    const camposPermitidos = [
      'url',
      'titulo',
      'anio',
      'generos',
      'edad',
      'poster',
      'trailer',
      'imdb',
      'sinopsis'
    ];

    const cambios = {};

    for (const campo of camposPermitidos) {
      if (Object.prototype.hasOwnProperty.call(req.body, campo)) {
        cambios[campo] = req.body[campo];
      }
    }

    if (Object.keys(cambios).length === 0) {
      return res.status(400).json({
        error: 'No se proporcionaron campos para actualizar.'
      });
    }

    const pelicula = await Pelicula.findOneAndUpdate(
      { id: req.params.id },
      { $set: cambios },
      { new: true, runValidators: true }
    );

    if (!pelicula) {
      return res.status(404).json({
        error: 'Película no encontrada.'
      });
    }

    return res.status(200).json({
      mensaje: 'Película actualizada correctamente.',
      pelicula
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        error: 'Los datos de la película no son válidos.',
        detalles: Object.values(error.errors).map(err => err.message)
      });
    }

    next(error);
  }
});

// DELETE /api/peliculas/admin/:id: eliminar película y sus referencias (ADMIN). SOLO funciona configurado en Mongo Atlas con un replica set
router.delete('/admin/:id', requiereAutenticacion, requiereAdmin, async (req, res, next) => {
  const sesion = await Pelicula.startSession();

  try {
    if (!/^[a-z0-9-]+$/.test(req.params.id)) {
      return res.status(400).json({
        error: 'Identificador de película inválido.'
      });
    }

    await sesion.withTransaction(async () => {
      const pelicula = await Pelicula.findOneAndDelete(
        { id: req.params.id },
        { session: sesion }
      );

      if (!pelicula) {
        const error = new Error('Película no encontrada.');
        error.status = 404;
        throw error;
      }

      await Resena.deleteMany(
        { peliculaId: req.params.id },
        { session: sesion }
      );

      await Lista.updateMany(
        { peliculas: req.params.id },
        { $pull: { peliculas: req.params.id } },
        { session: sesion }
      );

      await Usuario.updateMany(
        { favoritos: req.params.id },
        { $pull: { favoritos: req.params.id } },
        { session: sesion }
      );
    });

    return res.status(200).json({
      mensaje: 'Película y sus referencias eliminadas correctamente.'
    });
  } catch (error) {
    if (error.status === 404) {
      return res.status(404).json({ error: error.message });
    }

    next(error);
  } finally {
    await sesion.endSession();
  }
});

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
