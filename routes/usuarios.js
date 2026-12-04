const express = require('express');
const Usuario = require('../models/esquemaUser');
const Resena = require('../models/esquemaReseña');
const Pelicula = require('../models/Pelicula');
const { hashPassword } = require('../utils/passwords');
const requiereAutenticacion = require('../middleware/autenticacion');

const router = express.Router();

// REGISTRAR USUARIO
router.post('/', async (req, res, next) => {
  try {
    const { usuario, correo, clave, fechaNac } = req.body || {};

    if (
      typeof usuario !== 'string' ||
      typeof correo !== 'string' ||
      typeof clave !== 'string' ||
      typeof fechaNac !== 'string' ||
      !usuario.trim() ||
      !correo.trim() ||
      !clave
    ) {
      return res.status(400).json({ error: 'Completa todos los campos.' });
    }

    const usuarioLimpio = usuario.trim().toLowerCase();
    const correoLimpio = correo.trim().toLowerCase();

    if (!/^[a-zA-Z0-9_]+$/.test(usuarioLimpio)) {
      return res.status(400).json({
        error: 'El nombre de usuario solo puede contener letras, números y guion bajo (_).'
      });
    }

    if (/\s/.test(clave)) {
      return res.status(400).json({
        error: 'La contraseña no puede contener espacios.'
      });
    }

    if (usuarioLimpio.length < 6 || usuarioLimpio.length > 20) {
      return res.status(400).json({
        error: 'El usuario debe tener entre 6 y 20 caracteres.'
      });
    }

    if (clave.length < 6 || clave.length > 20) {
      return res.status(400).json({
        error: 'La contraseña debe tener entre 6 y 20 caracteres.'
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoLimpio)) {
      return res.status(400).json({
        error: 'El formato del correo no es válido.'
      });
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(fechaNac)) {
      return res.status(400).json({
        error: 'La fecha de nacimiento no es válida.'
      });
    }

    const fechaNacimiento = new Date(`${fechaNac}T00:00:00.000Z`);
    const hoy = new Date().toISOString().slice(0, 10);

    if (
      Number.isNaN(fechaNacimiento.getTime()) ||
      fechaNacimiento.toISOString().slice(0, 10) !== fechaNac ||
      fechaNac > hoy
    ) {
      return res.status(400).json({
        error: 'La fecha de nacimiento no es válida.'
      });
    }

    const [anioActual, mesActual, diaActual] = hoy.split('-').map(Number);
    const [anioNac, mesNac, diaNac] = fechaNac.split('-').map(Number);

    let edad = anioActual - anioNac;

    if (
      mesActual < mesNac ||
      (mesActual === mesNac && diaActual < diaNac)
    ) {
      edad--;
    }

    if (edad < 5 || edad > 100) {
      return res.status(400).json({
        error: 'La edad debe estar entre 5 y 100 años.'
      });
    }

    const passwordHash = await hashPassword(clave);

    const nuevoUsuario = await Usuario.create({
      usuario: usuarioLimpio,
      correo: correoLimpio,
      passwordHash,
      fechaNacimiento
    });

    return res.status(201).json({
      mensaje: 'Cuenta creada.',
      usuario: {
        id: nuevoUsuario._id,
        usuario: nuevoUsuario.usuario,
        correo: nuevoUsuario.correo,
        fechaNacimiento: nuevoUsuario.fechaNacimiento
      }
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        error: 'Ese usuario o correo ya está registrado.'
      });
    }

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        error: 'Los datos no cumplen el formato requerido.'
      });
    }

    next(error);
  }
});

// ESTADÍSTICAS PÚBLICAS
router.get('/estadisticas', async (req, res, next) => {
  try {
    const [totalUsuarios, totalPeliculas, totalResenas, resultadoFavoritos] =
      await Promise.all([
        Usuario.countDocuments(),
        Pelicula.countDocuments(),
        Resena.countDocuments(),
        Usuario.aggregate([
          {
            $project: {
              cantidad: {
                $size: { $ifNull: ['$favoritos', []] }
              }
            }
          },
          {
            $group: {
              _id: null,
              total: { $sum: '$cantidad' }
            }
          }
        ])
      ]);

    return res.status(200).json({
      totalUsuarios,
      totalPeliculas,
      totalResenas,
      totalFavoritos: resultadoFavoritos[0]?.total || 0
    });
  } catch (error) {
    next(error);
  }
});

// ACTUALIZAR DESCRIPCIÓN DEL USUARIO AUTENTICADO
router.patch('/perfil', requiereAutenticacion, async (req, res, next) => {
  try {
    const { descripcion } = req.body || {};

    if (
      typeof descripcion !== 'string' ||
      descripcion.trim().length > 150
    ) {
      return res.status(400).json({
        error: 'La descripción debe tener como máximo 150 caracteres.'
      });
    }

    const cuenta = await Usuario.findById(req.usuario.id);

    if (!cuenta) {
      return res.status(404).json({
        error: 'Usuario no encontrado.'
      });
    }

    cuenta.descripcion = descripcion.trim();
    await cuenta.save();

    return res.status(200).json({
      mensaje: 'Descripción actualizada.',
      descripcion: cuenta.descripcion
    });
  } catch (error) {
    next(error);
  }
});

// AÑADIR O QUITAR FAVORITOS DEL USUARIO AUTENTICADO
router.put('/perfil/favoritos', requiereAutenticacion, async (req, res, next) => {
  try {
    const { peliculaId } = req.body || {};

    if (
      typeof peliculaId !== 'string' ||
      !/^[a-z0-9-]+$/.test(peliculaId.trim())
    ) {
      return res.status(400).json({
        error: 'Identificador de película inválido.'
      });
    }

    const idPelicula = peliculaId.trim();

    const peliculaExiste = await Pelicula.exists({ id: idPelicula });

    if (!peliculaExiste) {
      return res.status(404).json({
        error: 'La película no existe.'
      });
    }

    const cuenta = await Usuario.findById(req.usuario.id);

    if (!cuenta) {
      return res.status(404).json({
        error: 'Usuario no encontrado.'
      });
    }

    if (!Array.isArray(cuenta.favoritos)) {
      cuenta.favoritos = [];
    }

    const indice = cuenta.favoritos.indexOf(idPelicula);
    let accion;

    if (indice === -1) {
      cuenta.favoritos.push(idPelicula);
      accion = 'añadida';
    } else {
      cuenta.favoritos.splice(indice, 1);
      accion = 'eliminada';
    }

    await cuenta.save();

    return res.status(200).json({
      mensaje: `Película ${accion} de favoritos.`,
      favoritos: cuenta.favoritos
    });
  } catch (error) {
    next(error);
  }
});

// CONSULTAR PERFIL PÚBLICO
router.get('/:usuario', async (req, res, next) => {
  try {
    const nombreUsuario = req.params.usuario.trim().toLowerCase();

    const cuenta = await Usuario.findOne({
      usuario: nombreUsuario
    }).select('usuario createdAt descripcion favoritos');

    if (!cuenta) {
      return res.status(404).json({
        error: 'Usuario no encontrado.'
      });
    }

    const favoritosIds = cuenta.favoritos || [];

    const [peliculasFavoritas, resenas] = await Promise.all([
      Pelicula.find({
        id: { $in: favoritosIds }
      }).lean(),

      Resena.find({
        usuarioId: cuenta._id
      })
        .populate('usuarioId', 'usuario')
        .sort({ createdAt: -1 })
        .lean()
    ]);

    // Mantiene el orden en que el usuario guardó sus favoritos.
    const peliculasPorId = new Map(
      peliculasFavoritas.map(pelicula => [pelicula.id, pelicula])
    );

    const favoritosOrdenados = favoritosIds
      .map(id => peliculasPorId.get(id))
      .filter(Boolean);

    return res.status(200).json({
      usuario: cuenta.usuario,
      fechaCreacion: cuenta.createdAt,
      descripcion: cuenta.descripcion || '',
      favoritos: favoritosOrdenados,
      resenas
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;