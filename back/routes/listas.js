
const express = require('express');
const Lista = require('../models/esquemaLista');
const Pelicula = require('../models/Pelicula');
const requiereAutenticacion = require('../middleware/autenticacion');
const requiereAdmin = require('../middleware/autorizacion');
const Usuario = require('../models/esquemaUser');

const router = express.Router();

// CREAR LISTA
router.post('/', requiereAutenticacion, async (req, res, next) => {
  try {
    const { nombre, descripcion, publica } = req.body || {};

    if (typeof nombre !== 'string' || !nombre.trim() || nombre.trim().length > 50) {
      return res.status(400).json({
        error: 'El nombre debe tener entre 1 y 50 caracteres.'
      });
    }

    if (descripcion !== undefined &&
      (typeof descripcion !== 'string' || descripcion.trim().length > 200)) {
      return res.status(400).json({
        error: 'La descripción no puede superar los 200 caracteres.'
      });
    }

    if (publica !== undefined && typeof publica !== 'boolean') {
      return res.status(400).json({
        error: 'La privacidad debe ser pública o privada.'
      });
    }

    const lista = await Lista.create({
      usuarioId: req.usuario.id,
      nombre: nombre.trim(),
      descripcion: descripcion?.trim() || '',
      publica: publica ?? false
    });

    return res.status(201).json({
      mensaje: 'Lista creada correctamente.',
      lista
    });
  } catch (error) {
    next(error);
  }
});

// INCORPORAR LOS DATOS DE LAS PELÍCULAS A LAS LISTAS
async function incluirPeliculas(listas) {
  const ids = [
    ...new Set(listas.flatMap(lista => lista.peliculas || []))
  ];

  const peliculas = await Pelicula.find({
    id: { $in: ids }
  }).select('id titulo poster anio').lean();

  const peliculasPorId = new Map(
    peliculas.map(pelicula => [pelicula.id, pelicula])
  );

  return listas.map(lista => ({
    ...lista,
    peliculas: (lista.peliculas || [])
      .map(id => peliculasPorId.get(id))
      .filter(Boolean)
  }));
}

// CONSULTAR TODAS LAS LISTAS (ADMIN)
router.get('/admin', requiereAutenticacion, requiereAdmin, async (req, res, next) => {
  try {
    const listas = await Lista.find()
      .sort({ createdAt: -1 })
      .populate('usuarioId', 'usuario')
      .lean();

    const listasConPeliculas = await incluirPeliculas(listas);

    const resultado = listasConPeliculas.map(lista => ({
      ...lista,
      usuario: lista.usuarioId?.usuario || 'Usuario eliminado'
    }));

    return res.status(200).json({
      listas: resultado
    });
  } catch (error) {
    next(error);
  }
});

// CONSULTAR LISTAS PROPIAS
router.get('/mis-listas', requiereAutenticacion, async (req, res, next) => {
  try {
    const listas = await Lista.find({
        usuarioId: req.usuario.id
    }).sort({ createdAt: -1 }).lean();

    const listasConPeliculas = await incluirPeliculas(listas);

    return res.status(200).json({
      listas: listasConPeliculas
    });
  } catch (error) {
    next(error);
  }
});

// CONSULTAR LISTAS PÚBLICAS DE UN USUARIO
router.get('/usuario/:usuario', async (req, res, next) => {
  try {
    const Usuario = require('../models/esquemaUser');

    const cuenta = await Usuario.findOne({
      usuario: req.params.usuario.trim().toLowerCase()
    }).select('_id');

    if (!cuenta) {
      return res.status(404).json({
        error: 'Usuario no encontrado.'
      });
    }

    const listas = await Lista.find({
      usuarioId: cuenta._id,
      publica: true
    }).sort({ createdAt: -1 }).lean();

    const listasConPeliculas = await incluirPeliculas(listas);

    return res.status(200).json({
      listas: listasConPeliculas
    });
  } catch (error) {
    next(error);
  }
});

// CONSULTAR UNA LISTA
router.get('/:id', async (req, res, next) => {
  try {
    if (!/^[a-f\d]{24}$/i.test(req.params.id)) {
      return res.status(400).json({ error: 'Identificador inválido.' });
    }

    const lista = await Lista.findById(req.params.id).lean();

    if (!lista) {
      return res.status(404).json({ error: 'Lista no encontrada.' });
    }

    const esPropietario = req.session?.usuarioId === String(lista.usuarioId);

    if (!lista.publica && !esPropietario) {
      return res.status(404).json({ error: 'Lista no encontrada.' });
    }

    const peliculas = await Pelicula.find({
      id: { $in: lista.peliculas }
    }).lean();

    const peliculasPorId = new Map(peliculas.map(p => [p.id, p]));

    return res.status(200).json({
      lista: {
        ...lista,
        peliculas: lista.peliculas.map(id => peliculasPorId.get(id)).filter(Boolean)
      }
    });
  } catch (error) {
    next(error);
  }
});

// EDITAR LISTA
router.patch('/:id', requiereAutenticacion, async (req, res, next) => {
  try {
    const { nombre, descripcion, publica } = req.body || {};

    const lista = await Lista.findOne({
      _id: req.params.id,
      usuarioId: req.usuario.id
    });

    if (!lista) {
      return res.status(404).json({ error: 'Lista no encontrada.' });
    }

    if (nombre !== undefined) {
      if (typeof nombre !== 'string' || !nombre.trim() || nombre.trim().length > 50) {
        return res.status(400).json({ error: 'Nombre inválido.' });
      }
      lista.nombre = nombre.trim();
    }

    if (descripcion !== undefined) {
      if (typeof descripcion !== 'string' || descripcion.trim().length > 200) {
        return res.status(400).json({ error: 'Descripción inválida.' });
      }
      lista.descripcion = descripcion.trim();
    }

    if (publica !== undefined) {
      if (typeof publica !== 'boolean') {
        return res.status(400).json({ error: 'Privacidad inválida.' });
      }
      lista.publica = publica;
    }

    await lista.save();

    return res.status(200).json({
      mensaje: 'Lista actualizada.',
      lista
    });
  } catch (error) {
    next(error);
  }
});

// AÑADIR PELÍCULA A UNA LISTA
router.post('/:id/peliculas', requiereAutenticacion, async (req, res, next) => {
  try {
    const { peliculaId } = req.body || {};

    if (typeof peliculaId !== 'string' || !/^[a-z0-9-]+$/.test(peliculaId.trim())) {
      return res.status(400).json({ error: 'Identificador de película inválido.' });
    }

    const lista = await Lista.findOne({
      _id: req.params.id,
      usuarioId: req.usuario.id
    });

    if (!lista) {
      return res.status(404).json({ error: 'Lista no encontrada.' });
    }

    const id = peliculaId.trim();
    const existe = await Pelicula.exists({ id });

    if (!existe) {
      return res.status(404).json({ error: 'Película no encontrada.' });
    }

    if (!lista.peliculas.includes(id)) {
      lista.peliculas.push(id);
      await lista.save();
    }

    return res.status(200).json({
      mensaje: 'Película añadida.',
      peliculas: lista.peliculas
    });
  } catch (error) {
    next(error);
  }
});

// QUITAR PELÍCULA DE UNA LISTA
router.delete('/:id/peliculas/:peliculaId', requiereAutenticacion, async (req, res, next) => {
  try {
    const lista = await Lista.findOne({
      _id: req.params.id,
      usuarioId: req.usuario.id
    });

    if (!lista) {
      return res.status(404).json({ error: 'Lista no encontrada.' });
    }

    lista.peliculas = lista.peliculas.filter(
      id => id !== req.params.peliculaId
    );

    await lista.save();

    return res.status(200).json({
      mensaje: 'Película quitada.',
      peliculas: lista.peliculas
    });
  } catch (error) {
    next(error);
  }
});

// ELIMINAR LISTA
router.delete('/:id', requiereAutenticacion, async (req, res, next) => {
  try {
    const lista = await Lista.findOneAndDelete({
      _id: req.params.id,
      usuarioId: req.usuario.id
    });

    if (!lista) {
      return res.status(404).json({ error: 'Lista no encontrada.' });
    }

    return res.status(200).json({
      mensaje: 'Lista eliminada.'
    });
  } catch (error) {
    next(error);
  }
});

// ELIMINAR LISTA COMO ADMINISTRADOR
router.delete('/admin/:id', requiereAutenticacion, requiereAdmin, async (req, res, next) => {
  try {
    if (!/^[a-f\d]{24}$/i.test(req.params.id)) {
      return res.status(400).json({
        error: 'Identificador de lista inválido.'
      });
    }

    const lista = await Lista.findByIdAndDelete(req.params.id);

    if (!lista) {
      return res.status(404).json({
        error: 'Lista no encontrada.'
      });
    }

    return res.status(200).json({
      mensaje: 'Lista eliminada correctamente.'
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;