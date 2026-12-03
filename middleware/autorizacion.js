function requiereAdmin(req, res, next) {
  if (!req.usuario) {
    return res.status(401).json({
      error: 'Debes iniciar sesión.'
    });
  }

  if (req.usuario.rol !== 'admin') {
    return res.status(403).json({
      error: 'No tienes permisos de administrador.'
    });
  }

  next();
}

module.exports = requiereAdmin;