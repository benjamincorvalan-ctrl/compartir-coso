const path = require('node:path');
const mongoose = require('mongoose');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

// La conexión y las credenciales se mantienen exclusivamente en el backend.
async function conectarDB() {
  if (!process.env.MONGODB_URI) {
    throw new Error('Falta MONGODB_URI en el archivo backend/.env');
  }
  await mongoose.connect(process.env.MONGODB_URI, {
    dbName: 'cinebit',
    serverSelectionTimeoutMS: 30000
  });
  console.log('MongoDB conectado: cinebit');
}

// Evita imprimir una URI o credenciales en los mensajes de diagnóstico.
function informarError(error) {
  const mensaje = String(error.message || '')
    .replace(/mongodb(?:\+srv)?:\/\/[^\s]+/gi, '[URI oculta]');
  console.error(`${error.name || 'Error'}: ${mensaje}`);
}

module.exports = { conectarDB, informarError };
