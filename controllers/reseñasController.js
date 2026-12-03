
const Resena = require('../models/esquemaReseña');

// CREAR RESEÑA
exports.crearResena = async (req, res) => {
  try {
    const { peliculaId, puntuacion } = req.body;

    const idPelicula = Number(peliculaId);

    if (
      peliculaId === undefined ||
      peliculaId === null ||
      peliculaId === '' ||
      !Number.isSafeInteger(idPelicula) ||
      idPelicula <= 0
    ) {
      return res.status(400).json({
        error: 'Identificador de película inválido.'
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

    const nuevaResena = await Resena.create({
      usuarioId: req.usuario.id,
      peliculaId: idPelicula,
      puntuacion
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
    const peliculaId = Number(req.params.peliculaId);

    if (
      !Number.isSafeInteger(peliculaId) ||
      peliculaId <= 0
    ) {
      return res.status(400).json({
        error: 'Identificador de película inválido.'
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
    const { puntuacion } = req.body;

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

    const resena = await Resena.findOneAndUpdate(
      {
        _id: id,
        usuarioId: req.usuario.id
      },
      {
        puntuacion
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
