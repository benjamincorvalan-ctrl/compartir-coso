const Usuario = require('../models/esquemaUser');

async function requiereAutenticacion(req, res, next) {
  try {
    if (!req.session?.usuarioId) {
      return res.status(401).json({
        error: 'Debes iniciar sesión.'
      });
    }

    const cuenta = await Usuario.findById(
      req.session.usuarioId
    ).select('_id usuario rol');

    if (!cuenta) {
      return res.status(401).json({
        error: 'Usuario no encontrado.'
      });
    }

    req.usuario = {
      id: cuenta._id.toString(),
      usuario: cuenta.usuario,
      rol: cuenta.rol
    };

    next();

  } catch (error) {
    next(error);
  }
}

module.exports = requiereAutenticacion;