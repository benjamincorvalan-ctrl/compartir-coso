const mongoose = require('mongoose');
const { conectarDB, informarError } = require('../config/db');
const Pelicula = require('../models/Pelicula');
const peliculas = require('../data/peliculas_iniciales.json');

// Importación inicial: solo añade IDs nuevos, no borra ni sobrescribe películas.
async function importarPeliculas() {
  try {
    await conectarDB();
    await Pelicula.init(); // Espera el índice único del campo id.
    if (new Set(peliculas.map(p => p.id)).size !== peliculas.length) {
      throw new Error('Existen IDs duplicados en el archivo JSON.');
    }
    // Valida todo el catálogo antes de comenzar a escribir.
    for (const datos of peliculas) await new Pelicula(datos).validate();
    const operaciones = peliculas.map(datos => ({
      updateOne: {
        filter: { id: datos.id },
        update: { $setOnInsert: { ...datos, createdAt: new Date(), updatedAt: new Date() } },
        upsert: true,
        timestamps: false
      }
    }));
    const resultado = await Pelicula.bulkWrite(operaciones);
    console.log(`Películas nuevas: ${resultado.upsertedCount}`);
    console.log(`Películas existentes: ${resultado.matchedCount}`);
    console.log(`Total en MongoDB: ${await Pelicula.countDocuments()}`);
  } catch (error) {
    informarError(error);
    process.exitCode = 1;
  } finally { await mongoose.disconnect(); }
}
importarPeliculas();
