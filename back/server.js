const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const { MongoStore } = require('connect-mongo');
const { conectarDB, informarError } = require('./config/db');
const rutasPeliculas = require('./routes/peliculas');
const rutasUsuarios = require('./routes/usuarios');
const rutasLogin = require('./routes/login');
const rutasResenas = require('./routes/reseñas');
const rutasListas = require('./routes/listas');
const app = express();
const puerto = Number(process.env.PORT || 3000);

app.disable('x-powered-by');

// Habilitar CORS para permitir peticiones desde el frontend (Vite)
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', 'http://localhost:5173');
  res.header('Access-Control-Allow-Credentials', 'true');
  res.header('Vary', 'Origin');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

app.use(express.json());
if (!process.env.SESSION_SECRET) {
  throw new Error('Falta SESSION_SECRET en el archivo .env');
}

app.use(session({
  name: 'cinebit.sid',
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl: process.env.MONGODB_URI,
    dbName: 'cinebit',
    collectionName: 'sesiones'
  }),
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 24 * 60 * 60 * 1000
  }
}));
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
app.use('/api/resenas', rutasResenas);
app.use('/api/listas', rutasListas);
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