const express = require('express');
const Usuario = require('../models/esquemaUser');
const Resena = require('../models/esquemaReseña');
const Pelicula = require('../models/Pelicula');
const Lista = require('../models/esquemaLista');
const { hashPassword } = require('../utils/passwords');
const requiereAutenticacion = require('../middleware/autenticacion');
const requiereAdmin = require('../middleware/autorizacion');
const mongoose = require('mongoose');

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

// CONSULTAR TODOS LOS PERFILES (ADMIN)
router.get(
  '/admin',
  requiereAutenticacion,
  requiereAdmin,
  async (req, res, next) => {
    try {
      const usuarios = await Usuario.find()
        .select('usuario correo fechaNacimiento descripcion favoritos rol createdAt')
        .sort({ createdAt: -1 })
        .lean();

      return res.status(200).json({
        usuarios: usuarios.map(usuario => ({
          ...usuario,
          totalFavoritos: usuario.favoritos?.length || 0
        }))
      });
    } catch (error) {
      next(error);
    }
  }
);

// CONSULTAR PERFIL COMPLETO (ADMIN)
router.get(
  '/admin/:id',
  requiereAutenticacion,
  requiereAdmin,
  async (req, res, next) => {
    try {
      if (!/^[a-fA-F0-9]{24}$/.test(req.params.id)) {
        return res.status(400).json({
          error: 'Identificador de usuario inválido.'
        });
      }

      const cuenta = await Usuario.findById(req.params.id)
        .select('usuario correo fechaNacimiento descripcion favoritos rol createdAt')
        .lean();

      if (!cuenta) {
        return res.status(404).json({
          error: 'Usuario no encontrado.'
        });
      }

      const [resenas, listas] = await Promise.all([
        Resena.find({ usuarioId: cuenta._id })
          .sort({ createdAt: -1 })
          .lean(),

        Lista.find({ usuarioId: cuenta._id })
          .sort({ createdAt: -1 })
          .lean()
      ]);

      const peliculas = await Pelicula.find({
        id: {
          $in: [
            ...resenas.map(resena => resena.peliculaId),
            ...(cuenta.favoritos || [])
          ]
        }
      })
        .select('id titulo')
        .lean();
      
      const peliculasPorId = new Map(
        peliculas.map(pelicula => [pelicula.id, pelicula])
      );

      const favoritosConPelicula = (cuenta.favoritos || []).map(
        peliculaId => ({
          id: peliculaId,
          titulo: peliculasPorId.get(peliculaId)?.titulo || peliculaId
        })
      );
      const resenasConPelicula = resenas.map(resena => ({
        ...resena,
        pelicula: peliculasPorId.get(resena.peliculaId) || null
      }));

      return res.status(200).json({
        usuario: {
         ...cuenta,
          favoritos: favoritosConPelicula,
          totalFavoritos: cuenta.favoritos?.length || 0
        },
        resenas: resenasConPelicula,
        listas
      });
    } catch (error) {
      next(error);
    }
  }
);

// EDITAR PERFIL DE UN USUARIO (ADMIN)
router.patch(
  '/admin/:id',
  requiereAutenticacion,
  requiereAdmin,
  async (req, res, next) => {
    try {
      if (!/^[a-fA-F0-9]{24}$/.test(req.params.id)) {
        return res.status(400).json({
          error: 'Identificador de usuario inválido.'
        });
      }

      const { usuario, correo, fechaNacimiento, descripcion } = req.body || {};

      if (
        usuario === undefined &&
        correo === undefined &&
        fechaNacimiento === undefined &&
        descripcion === undefined
      ) {
        return res.status(400).json({
          error: 'No se proporcionaron datos para actualizar.'
        });
      }

      const cuenta = await Usuario.findById(req.params.id);

      if (!cuenta) {
        return res.status(404).json({
          error: 'Usuario no encontrado.'
        });
      }

      if (usuario !== undefined) {
        if (
          typeof usuario !== 'string' ||
          usuario.trim().length < 6 ||
          usuario.trim().length > 20 ||
          !/^[a-zA-Z0-9_]+$/.test(usuario.trim())
        ) {
          return res.status(400).json({
            error: 'El usuario debe tener entre 6 y 20 caracteres y solo puede contener letras, números y guion bajo.'
          });
        }

        cuenta.usuario = usuario.trim().toLowerCase();
      }

      if (correo !== undefined) {
        if (
          typeof correo !== 'string' ||
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())
        ) {
          return res.status(400).json({
            error: 'El correo no tiene un formato válido.'
          });
        }

        cuenta.correo = correo.trim().toLowerCase();
      }

      if (fechaNacimiento !== undefined) {
        if (
          typeof fechaNacimiento !== 'string' ||
          !/^\d{4}-\d{2}-\d{2}$/.test(fechaNacimiento)
        ) {
          return res.status(400).json({
            error: 'La fecha de nacimiento no es válida.'
          });
        }

        const fecha = new Date(`${fechaNacimiento}T00:00:00.000Z`);

        if (
          Number.isNaN(fecha.getTime()) ||
          fecha.toISOString().slice(0, 10) !== fechaNacimiento ||
          fechaNacimiento > new Date().toISOString().slice(0, 10)
        ) {
          return res.status(400).json({
            error: 'La fecha de nacimiento no es válida.'
          });
        }

        cuenta.fechaNacimiento = fecha;
      }

      if (descripcion !== undefined) {
        if (
          typeof descripcion !== 'string' ||
          descripcion.trim().length > 150
        ) {
          return res.status(400).json({
            error: 'La descripción debe tener como máximo 150 caracteres.'
          });
        }

        cuenta.descripcion = descripcion.trim();
      }

      await cuenta.save();

      return res.status(200).json({
        mensaje: 'Perfil actualizado correctamente.',
        usuario: {
          id: cuenta._id,
          usuario: cuenta.usuario,
          correo: cuenta.correo,
          fechaNacimiento: cuenta.fechaNacimiento,
          descripcion: cuenta.descripcion,
          rol: cuenta.rol
        }
      });
    } catch (error) {
      if (error.code === 11000) {
        return res.status(409).json({
          error: 'Ese nombre de usuario o correo ya está registrado.'
        });
      }

      next(error);
    }
  }
);

// ELIMINAR PERFIL Y TODOS SUS DATOS RELACIONADOS (ADMIN)
router.delete(
  '/admin/:id',
  requiereAutenticacion,
  requiereAdmin,
  async (req, res, next) => {
    try {
      const id = req.params.id;

      if (!/^[a-fA-F0-9]{24}$/.test(id)) {
        return res.status(400).json({
          error: 'Identificador de usuario inválido.'
        });
      }

      if (req.usuario.id === id) {
        return res.status(403).json({
          error: 'No puedes eliminar tu propia cuenta desde el panel.'
        });
      }

      const cuenta = await Usuario.findById(id);

      if (!cuenta) {
        return res.status(404).json({
          error: 'Usuario no encontrado.'
        });
      }

      if (cuenta.rol === 'admin') {
        const totalAdministradores = await Usuario.countDocuments({
          rol: 'admin'
        });

        if (totalAdministradores <= 1) {
          return res.status(403).json({
            error: 'No puedes eliminar al último administrador.'
          });
        }
      }

      const [resultadoResenas, resultadoListas, resultadoSesiones] =
        await Promise.all([
          Resena.deleteMany({ usuarioId: cuenta._id }),
          Lista.deleteMany({ usuarioId: cuenta._id }),
          mongoose.connection.collection('sesiones').deleteMany({
            session: {
              $regex: `"usuarioId"\\s*:\\s*"${id}"`
            }
          })
        ]);

      await Usuario.deleteOne({ _id: cuenta._id });

      return res.status(200).json({
        mensaje: 'Perfil y datos relacionados eliminados correctamente.',
        eliminados: {
          resenas: resultadoResenas.deletedCount,
          listas: resultadoListas.deletedCount,
          sesiones: resultadoSesiones.deletedCount,
          usuarios: 1
        }
      });
    } catch (error) {
      next(error);
    }
  }
);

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

      const idsResenas = [...new Set(resenas.map(r => r.peliculaId))];
      const peliculasResenas = await Pelicula.find({ id: { $in: idsResenas }}).select('id titulo').lean();
      const titulosPorId = new Map(peliculasResenas.map(p => [p.id, p.titulo]));

const resenasConTitulo = resenas.map(r => ({
  ...r,
  peliculaTitulo: titulosPorId.get(r.peliculaId) || r.peliculaId
}));

    return res.status(200).json({
      usuario: cuenta.usuario,
      fechaCreacion: cuenta.createdAt,
      descripcion: cuenta.descripcion || '',
      favoritos: favoritosOrdenados,
      resenas: resenasConTitulo
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;