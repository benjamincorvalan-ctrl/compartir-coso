const express = require('express');
const router = express.Router();

const requiereAutenticacion = require('../middleware/autenticacion');
const requiereAdmin = require('../middleware/autorizacion');

const {
  crearResena,
  obtenerResenas,
  obtenerTodasResenas,
  actualizarResena,
  eliminarResena,
  obtenerTodasResenasAdmin,
  actualizarResenaAdmin,
  eliminarResenaAdmin
} = require('../controllers/reseñasController');

// Consultar todas las reseñas
router.get('/', obtenerTodasResenas);

// Rutas administrativas
router.get('/admin', requiereAutenticacion, requiereAdmin, obtenerTodasResenasAdmin);
router.patch('/admin/:id', requiereAutenticacion, requiereAdmin, actualizarResenaAdmin);
router.delete('/admin/:id', requiereAutenticacion, requiereAdmin, eliminarResenaAdmin);

// Consultar reseñas de una película
router.get('/:peliculaId', obtenerResenas);

// Crear una reseña
router.post('/', requiereAutenticacion, crearResena);

// Actualizar una reseña propia
router.put('/:id', requiereAutenticacion, actualizarResena);

// Eliminar una reseña propia
router.delete('/:id', requiereAutenticacion, eliminarResena);

module.exports = router;