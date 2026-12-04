const express = require('express');
const router = express.Router();

const requiereAutenticacion = require('../middleware/autenticacion');

const {
  crearResena,
  obtenerResenas,
  obtenerTodasResenas,
  actualizarResena,
  eliminarResena
} = require('../controllers/reseñasController');

// Consultar todas las reseñas
router.get('/', obtenerTodasResenas);

// Consultar reseñas de una película
router.get('/:peliculaId', obtenerResenas);

// Crear una reseña
router.post('/', requiereAutenticacion, crearResena);

// Actualizar una reseña propia
router.put('/:id', requiereAutenticacion, actualizarResena);

// Eliminar una reseña propia
router.delete('/:id', requiereAutenticacion, eliminarResena);

module.exports = router;