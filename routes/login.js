const express = require('express');
const Usuario = require('../models/esquemaUser');
const { verifyPassword } = require('../utils/passwords');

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

    return res.status(200).json({
      mensaje: 'Inicio de sesión correcto.',
      usuario: {
        id: cuenta._id,
        usuario: cuenta.usuario,
        correo: cuenta.correo
      }
    });

  } catch (error) {
    next(error);
  }
});

module.exports = router;