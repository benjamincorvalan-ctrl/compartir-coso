const express = require('express');
const Usuario = require('../models/esquemaUser');
const { verifyPassword } = require('../utils/passwords');
const requiereAutenticacion = require('../middleware/autenticacion');
const requiereAdmin = require('../middleware/autorizacion');

const router = express.Router();

router.post('/', async (req, res, next) => {
  try {
    const { usuario, clave } = req.body || {};

    if (
      typeof usuario !== 'string' ||
      typeof clave !== 'string' ||
      !usuario.trim() ||
      !clave
    ) {
      return res.status(400).json({
        error: 'Completa todos los campos.'
      });
    }

    const identificador = usuario.trim().toLowerCase();

    const cuenta = await Usuario.findOne({
      $or: [
        { usuario: identificador },
        { correo: identificador }
      ]
    }).select('+passwordHash');

    if (!cuenta) {
      return res.status(401).json({
        error: 'Usuario o contraseña incorrectos.'
      });
    }

    const coincide = await verifyPassword(
      clave,
      cuenta.passwordHash
    );

    if (!coincide) {
      return res.status(401).json({
        error: 'Usuario o contraseña incorrectos.'
      });
    }

    await new Promise((resolve, reject) => {
      req.session.regenerate((error) => {
        if (error) return reject(error);
        resolve();
      });
    });

    req.session.usuarioId = cuenta._id.toString();

    await new Promise((resolve, reject) => {
      req.session.save((error) => {
        if (error) return reject(error);
        resolve();
      });
    });

    return res.status(200).json({
      mensaje: 'Inicio de sesión correcto.',
      usuario: {
        id: cuenta._id,
        usuario: cuenta.usuario,
        correo: cuenta.correo,
        fechaNacimiento: cuenta.fechaNacimiento,
        createdAt: cuenta.createdAt,
        rol: cuenta.rol
      }
    });

  } catch (error) {
    next(error);
  }
});

router.get('/sesion', async (req, res, next) => {
  try {
    if (!req.session?.usuarioId) {
      return res.status(401).json({
        error: 'No hay una sesión activa.'
      });
    }

    const cuenta = await Usuario.findById(
      req.session.usuarioId
    );

    if (!cuenta) {
      return res.status(401).json({
        error: 'Usuario no encontrado.'
      });
    }

    return res.status(200).json({
      usuario: {
        id: cuenta._id,
        usuario: cuenta.usuario,
        correo: cuenta.correo,
        fechaNacimiento: cuenta.fechaNacimiento,
        createdAt: cuenta.createdAt,
        rol: cuenta.rol
      }
    });

  } catch (error) {
    next(error);
  }
});

router.post('/logout', (req, res, next) => {
  req.session.destroy((error) => {
    if (error) {
      return next(error);
    }

    res.clearCookie('cinebit.sid', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/'
    });

    return res.status(200).json({
      mensaje: 'Sesión cerrada correctamente.'
    });
  });
});

router.get('/admin', requiereAutenticacion, requiereAdmin, (req, res) => {
  return res.status(200).json({
    mensaje: 'Acceso de administrador autorizado.',
    usuario: req.usuario
  });
});

module.exports = router;