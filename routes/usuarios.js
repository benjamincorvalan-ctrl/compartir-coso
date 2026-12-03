const express = require('express');
const Usuario = require('../models/esquemaUser');
const { hashPassword } = require('../utils/passwords');

const router = express.Router();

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
    if (/\s/.test(usuario) || /\s/.test(clave)) {
      return res.status(400).json({
        error: 'El usuario y la contraseña no pueden contener espacios.'
      });
    }

    if (usuarioLimpio.length < 6 || usuarioLimpio.length > 20) {
      return res.status(400).json({ error: 'El usuario debe tener entre 6 y 20 caracteres.' });
    }

    if (clave.length < 6 || clave.length > 20) {
      return res.status(400).json({ error: 'La contraseña debe tener entre 6 y 20 caracteres.' });
    }

    // Comprueba el formato, no que el buzón realmente exista.
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoLimpio)) {
      return res.status(400).json({ error: 'El formato del correo no es válido.' });
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(fechaNac)) {
      return res.status(400).json({ error: 'La fecha de nacimiento no es válida.' });
    }

    const fechaNacimiento = new Date(`${fechaNac}T00:00:00.000Z`);
    const hoy = new Date().toISOString().slice(0, 10);

    if (
      Number.isNaN(fechaNacimiento.getTime()) ||
      fechaNacimiento.toISOString().slice(0, 10) !== fechaNac ||
      fechaNac > hoy
    ) {
      return res.status(400).json({ error: 'La fecha de nacimiento no es válida.' });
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
      return res.status(409).json({ error: 'Ese usuario o correo ya está registrado.' });
    }

    if (error.name === 'ValidationError') {
      return res.status(400).json({ error: 'Los datos no cumplen el formato requerido.' });
    }

    next(error);
  }
});

module.exports = router;