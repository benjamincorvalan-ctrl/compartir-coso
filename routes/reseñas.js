
const express = require('express');
const router = express.Router();

const requiereAutenticacion = require('../middleware/autenticacion');

const {
  crearResena,
  obtenerResenas,
  actualizarResena,
  eliminarResena
} = require('../controllers/reseñasController');

// Consultar reseñas de una película (público)
router.get('/:peliculaId', obtenerResenas);

// Crear una reseña (requiere autenticación)
router.post('/', requiereAutenticacion, crearResena);

// Actualizar una reseña propia (requiere autenticación)
router.put('/:id', requiereAutenticacion, actualizarResena);

// Eliminar una reseña propia (requiere autenticación)
router.delete('/:id', requiereAutenticacion, eliminarResena);

module.exports = router;
