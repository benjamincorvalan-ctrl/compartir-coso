const express = require('express');
const mongoose = require('mongoose');
const { conectarDB, informarError } = require('./config/db');
const rutasPeliculas = require('./routes/peliculas');
const app = express();
const puerto = Number(process.env.PORT || 3000);
const rutasUsuarios = require('./routes/usuarios');
const rutasLogin = require('./routes/login');


app.disable('x-powered-by');

// Habilitar CORS para permitir peticiones desde el frontend (Vite)
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

app.use(express.json());

// El ping comprueba que MongoDB responde en este momento.
app.get('/api/health', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) throw new Error('Desconectado');
    await mongoose.connection.db.command({ ping: 1 });
    res.json({ estado: 'ok', mongodb: 'conectado', base: mongoose.connection.name });
  } catch {
    res.status(503).json({ estado: 'error', mongodb: 'no disponible' });
  }
});
app.use('/api/peliculas', rutasPeliculas);
app.use('/api/usuarios', rutasUsuarios);
app.use('/api/login', rutasLogin);
app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada.' }));
app.use((error, req, res, next) => {
  informarError(error);
  if (res.headersSent) return next(error);
  res.status(500).json({ error: 'Error interno del servidor.' });
});

// Solo se inicia Express cuando la conexión a MongoDB está lista.
async function iniciar() {
  try {
    await conectarDB();
    app.listen(puerto, '127.0.0.1', () => {
      console.log(`API disponible en http://localhost:${puerto}/api/health`);
    });
  } catch (error) {
    informarError(error);
    process.exitCode = 1;
    await mongoose.disconnect();
  }
}
iniciar();