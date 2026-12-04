const Resena = require('../models/esquemaReseña');
const Pelicula = require('../models/Pelicula');

// CREAR RESEÑA
exports.crearResena = async (req, res) => {
  try {
    const { peliculaId, puntuacion, texto } = req.body || {};

    if (
      typeof peliculaId !== 'string' ||
      !/^[a-z0-9-]+$/.test(peliculaId.trim())
    ) {
      return res.status(400).json({
        error: 'Identificador de película inválido.'
      });
    }

    const idPelicula = peliculaId.trim();

    if (
      !Number.isInteger(puntuacion) ||
      puntuacion < 1 ||
      puntuacion > 5
    ) {
      return res.status(400).json({
        error: 'La puntuación debe estar entre 1 y 5 estrellas.'
      });
    }

    if (
      typeof texto !== 'string' ||
      !texto.trim() ||
      texto.trim().length > 2000
    ) {
      return res.status(400).json({
        error: 'La reseña debe tener entre 1 y 2000 caracteres.'
      });
    }

    const peliculaExiste = await Pelicula.exists({ id: idPelicula });

    if (!peliculaExiste) {
      return res.status(404).json({
        error: 'La película no existe.'
      });
    }

    const nuevaResena = await Resena.create({
      usuarioId: req.usuario.id,
      peliculaId: idPelicula,
      puntuacion,
      texto: texto.trim()
    });

    return res.status(201).json({
      mensaje: 'Reseña creada correctamente.',
      resena: nuevaResena
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        error: 'Ya has reseñado esta película.'
      });
    }

    console.error('Error al crear reseña:', error);

    return res.status(500).json({
      error: 'No se pudo crear la reseña.'
    });
  }
};


// OBTENER RESEÑAS DE UNA PELÍCULA
exports.obtenerResenas = async (req, res) => {
  try {
    const peliculaId = req.params.peliculaId;

    if (
      typeof peliculaId !== 'string' ||
      !/^[a-z0-9-]+$/.test(peliculaId)
    ) {
      return res.status(400).json({
        error: 'Identificador de película inválido.'
      });
    }

    const peliculaExiste = await Pelicula.exists({ id: peliculaId });

    if (!peliculaExiste) {
      return res.status(404).json({
        error: 'La película no existe.'
      });
    }

    const resenas = await Resena.find({ peliculaId })
      .populate('usuarioId', 'usuario')
      .sort({ createdAt: -1 });

    const resultado = await Resena.aggregate([
      {
        $match: { peliculaId }
      },
      {
        $group: {
          _id: null,
          promedio: { $avg: '$puntuacion' },
          total: { $sum: 1 }
        }
      }
    ]);

    return res.status(200).json({
      peliculaId,
      promedio: resultado[0]?.promedio
        ? Number(resultado[0].promedio.toFixed(1))
        : 0,
      total: resultado[0]?.total || 0,
      resenas
    });

  } catch (error) {
    console.error('Error al obtener reseñas:', error);

    return res.status(500).json({
      error: 'No se pudieron obtener las reseñas.'
    });
  }
};


// ACTUALIZAR RESEÑA
exports.actualizarResena = async (req, res) => {
  try {
    const { id } = req.params;
    const { puntuacion, texto } = req.body || {};

    if (!require('mongoose').isValidObjectId(id)) {
      return res.status(400).json({
        error: 'Identificador de reseña inválido.'
      });
    }

    if (
      !Number.isInteger(puntuacion) ||
      puntuacion < 1 ||
      puntuacion > 5
    ) {
      return res.status(400).json({
        error: 'La puntuación debe estar entre 1 y 5 estrellas.'
      });
    }

    if (
      typeof texto !== 'string' ||
      !texto.trim() ||
      texto.trim().length > 2000
    ) {
      return res.status(400).json({
        error: 'La reseña debe tener entre 1 y 2000 caracteres.'
      });
    }

    const resena = await Resena.findOneAndUpdate(
      {
        _id: id,
        usuarioId: req.usuario.id
      },
      {
        puntuacion,
        texto: texto.trim()
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!resena) {
      return res.status(404).json({
        error: 'Reseña no encontrada o sin permisos para modificarla.'
      });
    }

    return res.status(200).json({
      mensaje: 'Reseña actualizada correctamente.',
      resena
    });

  } catch (error) {
    console.error('Error al actualizar reseña:', error);

    return res.status(500).json({
      error: 'No se pudo actualizar la reseña.'
    });
  }
};


// ELIMINAR RESEÑA
exports.eliminarResena = async (req, res) => {
  try {
    const { id } = req.params;

    if (!require('mongoose').isValidObjectId(id)) {
      return res.status(400).json({
        error: 'Identificador de reseña inválido.'
      });
    }

    const resena = await Resena.findOneAndDelete({
      _id: id,
      usuarioId: req.usuario.id
    });

    if (!resena) {
      return res.status(404).json({
        error: 'Reseña no encontrada o sin permisos para eliminarla.'
      });
    }

    return res.status(200).json({
      mensaje: 'Reseña eliminada correctamente.'
    });

  } catch (error) {
    console.error('Error al eliminar reseña:', error);

    return res.status(500).json({
      error: 'No se pudo eliminar la reseña.'
    });
  }

};

// OBTENER TODAS LAS RESEÑAS
exports.obtenerTodasResenas = async (req, res) => {
  try {
    const resenas = await Resena.find()
      .populate('usuarioId', 'usuario')
      .sort({ createdAt: -1 });

    return res.status(200).json(resenas);

  } catch (error) {
    console.error('Error al obtener reseñas:', error);

    return res.status(500).json({
      error: 'No se pudieron obtener las reseñas.'
    });
  }
};

// GESTIÓN ADMINISTRATIVA DE RESEÑAS

// Obtener todas las reseñas con usuario y película
exports.obtenerTodasResenasAdmin = async (req, res) => {
  try {
    const resenas = await Resena.find()
      .populate('usuarioId', 'usuario')
      .sort({ createdAt: -1 })
      .lean();

    const peliculas = await Pelicula.find({
      id: { $in: resenas.map(resena => resena.peliculaId) }
    })
      .select('id titulo')
      .lean();

    const peliculasPorId = new Map(
      peliculas.map(pelicula => [pelicula.id, pelicula])
    );

    const resultado = resenas.map(resena => ({
      ...resena,
      usuario: resena.usuarioId?.usuario || 'Usuario eliminado',
      pelicula: peliculasPorId.get(resena.peliculaId) || null
    }));

    return res.status(200).json(resultado);

  } catch (error) {
    console.error('Error al obtener reseñas administrativas:', error);

    return res.status(500).json({
      error: 'No se pudieron obtener las reseñas.'
    });
  }
};


// Editar cualquier reseña como administrador
exports.actualizarResenaAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const { puntuacion, texto } = req.body || {};

    if (!require('mongoose').isValidObjectId(id)) {
      return res.status(400).json({
        error: 'Identificador de reseña inválido.'
      });
    }

    if (
      !Number.isInteger(puntuacion) ||
      puntuacion < 1 ||
      puntuacion > 5
    ) {
      return res.status(400).json({
        error: 'La puntuación debe estar entre 1 y 5 estrellas.'
      });
    }

    if (
      typeof texto !== 'string' ||
      !texto.trim() ||
      texto.trim().length > 2000
    ) {
      return res.status(400).json({
        error: 'La reseña debe tener entre 1 y 2000 caracteres.'
      });
    }

    const resena = await Resena.findByIdAndUpdate(
      id,
      {
        puntuacion,
        texto: texto.trim()
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!resena) {
      return res.status(404).json({
        error: 'Reseña no encontrada.'
      });
    }

    return res.status(200).json({
      mensaje: 'Reseña actualizada correctamente.',
      resena
    });

  } catch (error) {
    console.error('Error al actualizar reseña como administrador:', error);

    return res.status(500).json({
      error: 'No se pudo actualizar la reseña.'
    });
  }
};


// Eliminar cualquier reseña como administrador
exports.eliminarResenaAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    if (!require('mongoose').isValidObjectId(id)) {
      return res.status(400).json({
        error: 'Identificador de reseña inválido.'
      });
    }

    const resena = await Resena.findByIdAndDelete(id);

    if (!resena) {
      return res.status(404).json({
        error: 'Reseña no encontrada.'
      });
    }

    return res.status(200).json({
      mensaje: 'Reseña eliminada correctamente.'
    });

  } catch (error) {
    console.error('Error al eliminar reseña como administrador:', error);

    return res.status(500).json({
      error: 'No se pudo eliminar la reseña.'
    });
  }
};