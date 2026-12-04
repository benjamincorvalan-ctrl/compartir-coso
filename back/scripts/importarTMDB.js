const fs = require('node:fs');
const path = require('node:path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const { conectarDB, informarError } = require('../config/db');
const Pelicula = require('../models/Pelicula');

const { TMDB_TOKEN } = dotenv.parse(fs.readFileSync(path.join(__dirname, '..', '.env')));
const OBJETIVO = 200;
// Peliculas elegidas personalizadamente
const ELEGIDAS = [
  { titulo: 'The Pursuit of Happyness', anio: 2006 },
  { titulo: 'Inglourious Basterds', anio: 2009 },
  { titulo: 'Eternal Sunshine of the Spotless Mind', anio: 2004 },
  { titulo: 'Se7en', anio: 1995 },
  { titulo: 'WALL-E', anio: 2008 },
  { titulo: 'Joker', anio: 2019 },
  { titulo: 'Pretty Woman', anio: 1990 },
  { titulo: 'The Revenant', anio: 2015 },
  { titulo: 'The Matrix', anio: 1999 },
  { titulo: 'The Maze Runner', anio: 2014 },
  { titulo: 'The Hunger Games: Catching Fire', anio: 2013 },
  { titulo: 'The Hunger Games: Mockingjay - Part 1', anio: 2014 },
  { titulo: 'The Hunger Games: Mockingjay - Part 2', anio: 2015 },
  { titulo: 'The Hunger Games: The Ballad of Songbirds & Snakes', anio: 2023 },
  { titulo: 'The Hunger Games: Sunrise on the Reaping', anio: 2026 },
  { titulo: 'El castillo ambulante', anio: 2004 },
  { titulo: 'World War Z', anio: 2013 },
  { titulo: 'Ice Age', anio: 2002 },
  { titulo: 'The Sixth Sense', anio: 1999 },
  { titulo: 'Corpse Bride', anio: 2005 },
  { titulo: 'ParaNorman', anio: 2012 },
  { titulo: 'Fight Club', anio: 1999 },
  { titulo: 'The Texas Chain Saw Massacre', anio: 1974 },
  { titulo: 'The Count of Monte Cristo', anio: 2002 },
  { titulo: 'Rio', anio: 2011 },
  { tmdbId: 10674 }, // Mulan (1998)
  { titulo: 'Pirates of the Caribbean: The Curse of the Black Pearl', anio: 2003 },
];
const preparar = process.argv.includes('--preparar');
const guardar = process.argv.includes('--guardar');
const archivoJSON = path.join(__dirname, '..', 'data', 'peliculas_tmdb.json');
const hoy = new Date().toISOString().slice(0, 10);
const generos = {
  28: 'accion', 12: 'aventura', 16: 'animacion', 35: 'comedia',
  18: 'drama', 14: 'fantasia', 27: 'terror', 10402: 'musical',
  10749: 'romance', 878: 'cienciaficcion', 53: 'suspenso'
};
const edades = new Map([
  ['TE', 0], ['TE+7', 7], ['+7', 7], ['7', 7],
  ['14', 14], ['+14', 14], ['18', 18], ['+18', 18]
]);
const normalizar = s => String(s || '').normalize('NFD')
  .replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[^a-z0-9]/g, '');
const clave = (titulo, anio) => `${normalizar(titulo)}:${anio}`;
const imdbId = s => String(s || '').match(/tt\d+/)?.[0];

// Consulta TMDB sin mostrar el token ni incorporarlo a la URL.
// Consulta TMDB con reintentos automaticos.
async function consultar(ruta, params = {}) {
  const url = new URL(`https://api.themoviedb.org/3/${ruta}`);

  for (const [k, v] of Object.entries(params)) {
    url.searchParams.set(k, v);
  }

  const maxIntentos = 4;

  for (let intento = 1; intento <= maxIntentos; intento++) {
    try {
      const respuesta = await fetch(url, {
        headers: {
          Authorization: `Bearer ${TMDB_TOKEN}`,
          accept: 'application/json'
        },
        signal: AbortSignal.timeout(45000)
      });

      if (respuesta.status === 429 || respuesta.status >= 500) {
        throw new Error(`HTTP ${respuesta.status}`);
      }

      if (!respuesta.ok) {
        throw new Error(`TMDB: HTTP ${respuesta.status}`);
      }

      return await respuesta.json();

    } catch (error) {
      const temporal =
        error instanceof TypeError ||
        error.name === 'TimeoutError' ||
        error.name === 'AbortError' ||
        /^HTTP (429|5\d\d)$/.test(error.message);

      if (!temporal || intento === maxIntentos) {
        throw new Error(
          `Error consultando ${ruta}: ${error.message}` +
          ` (${error.cause?.code || 'sin codigo adicional'})`
        );
      }

      console.log(
        `Fallo temporal en ${ruta}. ` +
        `Reintento ${intento + 1}/${maxIntentos}...`
      );

      await new Promise(resolve =>
        setTimeout(resolve, 3000 * intento)
      );
    }
  }
}

function clasificacion(p) {
  // Clasificaciones utilizadas como referencia de edad.
  const sistemas = {
    CL: edades,
    US: new Map([
      ['G', 0],
      ['PG', 8],
      ['PG-13', 13],
      ['R', 18],
      ['NC-17', 18]
    ]),
    GB: new Map([
      ['U', 0],
      ['PG', 8],
      ['12', 12],
      ['12A', 12],
      ['15', 15],
      ['18', 18]
    ])
  };

  // Obtiene las clasificaciones disponibles de un pais.
  function obtenerValores(pais) {
    const registros = p.release_dates?.results
      ?.find(r => r.iso_3166_1 === pais)
      ?.release_dates || [];

    return registros
      .filter(r => r.release_date?.slice(0, 10) <= hoy)
      .map(r => sistemas[pais].get(
        String(r.certification || '')
          .toUpperCase()
          .replace(/\s/g, '')
      ))
      .filter(n => n !== undefined);
  }

  // Priorizar la clasificacion chilena.
  const chile = obtenerValores('CL');

  if (chile.length) {
    return Math.max(...chile);
  }

  // Si no existe, consultar clasificaciones internacionales.
  const alternativas = [
    ...obtenerValores('US'),
    ...obtenerValores('GB')
  ];

  if (alternativas.length) {
    const edad = Math.max(...alternativas);

    console.log(
      `Clasificacion internacional: ${p.title} (+${edad})`
    );

    return edad;
  }

  // No inventar una clasificacion si no hay informacion.
  return undefined;
}

function buscarTrailer(videos = []) {
  return videos.find(v => v.site === 'YouTube' && v.type === 'Trailer' &&
    v.official && /^[\w-]{11}$/.test(v.key));
}

// Compara identificadores estables y titulo/año. No modifica las originales (no duplicados).
function registro(peliculas) {
  const ids = new Set(), imdb = new Set(), titulos = new Set();
  function agregar(p, original) {
    ids.add(p.id);
    if (imdbId(p.imdb)) imdb.add(imdbId(p.imdb));
    titulos.add(clave(p.titulo, p.anio));
    if (original) titulos.add(clave(original, p.anio));
  }
  peliculas.forEach(p => agregar(p));
  return { agregar, repetida(p, original) {
    return ids.has(p.id) || (imdbId(p.imdb) && imdb.has(imdbId(p.imdb))) ||
      titulos.has(clave(p.titulo, p.anio)) ||
      (original && titulos.has(clave(original, p.anio)));
  }};
}

// Consulta los datos y valida que sean compatibles con el modelo de CineBit.
async function convertir(tmdbId, vistos) {
  const id = `tmdb-${tmdbId}`;
  const p = await consultar(`movie/${tmdbId}`, {
    language: 'es-ES', append_to_response: 'videos,release_dates'
  });
  const anio = Number(p.release_date?.slice(0, 4));
  const edad = clasificacion(p);
  const gs = (p.genres || []).map(g => generos[g.id]).filter(Boolean);
  const datos = { id, titulo: p.title, anio, generos: [...new Set(gs)], edad,
    poster: `https://image.tmdb.org/t/p/w500${p.poster_path}`,
    imdb: `https://www.imdb.com/title/${p.imdb_id}/`, sinopsis: p.overview,
    url: `pelicula.html?id=${id}` };
  if (vistos.repetida(datos, p.original_title)) return { motivo: 'duplicada' };
  if (p.adult || p.status !== 'Released' || !p.release_date || p.release_date > hoy ||
      !p.title || !p.overview?.trim() || !p.poster_path || !/^tt\d+$/.test(p.imdb_id || '') ||
      !Number.isInteger(anio) || anio < 1888 || anio > 2100 || edad === undefined || !gs.length) {
    return { motivo: 'datos incompletos, estreno futuro o clasificacion chilena desconocida' };
  }
  // Buscar trailers en distintos idiomas.
let videos = [...(p.videos?.results || [])];

let trailer = buscarTrailer(videos);

if (!trailer) {
  const v = await consultar(`movie/${tmdbId}/videos`, {
    language: 'en-US',
    include_video_language: 'es,en,null'
  });

  videos.push(...(v.results || []));
  trailer = buscarTrailer(videos);
}

// Si no existe uno marcado como oficial,
// buscar otro trailer registrado en TMDB.
if (!trailer) {
  trailer = videos.find(v =>
    v.site === 'YouTube' &&
    v.type === 'Trailer' &&
    /^[\w-]{11}$/.test(v.key)
  );

  if (trailer) {
    console.log(
      `Trailer sin etiqueta oficial: ${p.title}`
    );
  }
}

// No inventar enlaces si no hay trailers disponibles.
if (!trailer) {
  return { motivo: 'sin trailer disponible en TMDB' };
}

datos.trailer = `https://www.youtube.com/embed/${trailer.key}`;
  await new Pelicula(datos).validate();
  return { datos, original: p.original_title };
}

// Busca una pelicula elegida (eleccion personalizada por nosotros los integrantes).
async function buscarElegida(e) {
  if (Number.isInteger(e.tmdbId) && e.tmdbId > 0) return e.tmdbId;
  if (!e.titulo || !Number.isInteger(e.anio)) throw new Error('Cada elegida necesita titulo y anio, o tmdbId.');
  const r = await consultar('search/movie', { query: e.titulo, year: e.anio,
    language: 'es-ES', include_adult: 'false' });
  const candidatos = (r.results || []).filter(p => Number(p.release_date?.slice(0,4)) === e.anio);
  const exactos = candidatos.filter(p => [p.title, p.original_title].some(t => normalizar(t) === normalizar(e.titulo)));
  if (exactos.length === 1) return exactos[0].id;
  console.table(candidatos.map(p => ({ tmdbId: p.id, titulo: p.title, original: p.original_title, estreno: p.release_date })));
  throw new Error(`No hay coincidencia unica para ${e.titulo} (${e.anio}). Indica su tmdbId en ELEGIDAS.`);
}

async function importar() {
  await conectarDB();
  const existentes = await Pelicula.find({}, 'id titulo anio imdb').lean();
  const faltan = Math.max(0, OBJETIVO - existentes.length);
  const vistos = registro(existentes);
  console.log(`Peliculas actuales: ${existentes.length}. Faltantes: ${faltan}.`);
  if (!faltan) return;

  // Modo guardar: usa JSON; no vuelve a consultar TMDB.
  if (guardar) {
    const datos = JSON.parse(fs.readFileSync(archivoJSON, 'utf8'));
    if (!Array.isArray(datos) || datos.length !== faltan) throw new Error('El JSON no coincide con el numero de peliculas faltantes.');
    for (const p of datos) {
      if (vistos.repetida(p)) throw new Error(`Duplicada en el JSON: ${p.titulo}. No se insertaron datos.`);
      await new Pelicula(p).validate();
      vistos.agregar(p);
    }
    if (await Pelicula.countDocuments() !== existentes.length) throw new Error('El catalogo cambio. Prepara el JSON nuevamente.');
    await Pelicula.init();
    const resultado = await Pelicula.bulkWrite(datos.map(p => ({ updateOne: {
      filter: { id: p.id }, update: { $setOnInsert: { ...p, createdAt: new Date(), updatedAt: new Date() } },
      upsert: true, timestamps: false
    }})));
    console.log(`Peliculas nuevas: ${resultado.upsertedCount}`);
    console.log(`Total en MongoDB: ${await Pelicula.countDocuments()}`);
    return;
  }
  if (!TMDB_TOKEN) throw new Error('Falta TMDB_TOKEN en .env');
  const limite = preparar ? faltan : Math.min(5, faltan);
  const nuevas = [], examinadas = new Set();
  async function intentar(id, elegida = false) {
    if (examinadas.has(id)) return false;
    examinadas.add(id);
    const r = await convertir(id, vistos);
    if (!r.datos) {
      if (elegida && r.motivo !== 'duplicada') throw new Error(`Elegida TMDB ${id}: ${r.motivo}. Revisa la lista antes de continuar.`);
      if (elegida) console.log(`Elegida TMDB ${id}: ya existe, se omite.`);
      return false;
    }
    nuevas.push(r.datos);
    vistos.agregar(r.datos, r.original);
    console.log(`${nuevas.length}/${limite}: ${r.datos.titulo} (${r.datos.anio})${elegida ? ' [elegida]' : ''}`);
    return true;
  }
  // Las peliculas elegidas tienen prioridad sobre las automaticas.
  if (preparar && ELEGIDAS.length > faltan) throw new Error('Hay mas elegidas que espacios disponibles.');
  for (const e of ELEGIDAS) {
    if (nuevas.length >= limite) break;
    await intentar(await buscarElegida(e), true);
  }
  // Turnos por genero y epoca (asi tenemos mas variedad); las peliculas pueden tener varios generos.
  const periodos = [['1888-01-01','1999-12-31'], ['2000-01-01','2009-12-31'],
    ['2010-01-01','2019-12-31'], ['2020-01-01', hoy]];
  const grupos = Object.keys(generos).map((g,i) => ({g, i, turno: 0, paginas: [1,1,1,1], colas: [[],[],[],[]]}));
  async function siguiente(grupo, epoca) {
    const [desde,hasta] = periodos[epoca];
    // Limite de busqueda por grupo y periodo, para no consultar indefinidamente.
    while (grupo.colas[epoca].length || grupo.paginas[epoca] <= 6) {
      if (!grupo.colas[epoca].length) {
        const pagina = grupo.paginas[epoca]++;
        const r = await consultar('discover/movie', {
          language:'es-ES', include_adult:'false', include_video:'false',
          sort_by:'vote_count.desc', with_genres:grupo.g,
          'primary_release_date.gte':desde, 'primary_release_date.lte':hasta, page:pagina
        });
        grupo.colas[epoca] = r.results || [];
        if (pagina >= r.total_pages || !grupo.colas[epoca].length) grupo.paginas[epoca] = 7;
        if (!grupo.colas[epoca].length) break;
      }
      const p = grupo.colas[epoca].shift();
      if (await intentar(p.id)) return true;
    }
    return false;
  }
  while (nuevas.length < limite) {
    const antes = nuevas.length;
    for (const grupo of grupos) {
      if (nuevas.length >= limite) break;
      const inicial = (grupo.i + grupo.turno++) % periodos.length;
      for (let j=0; j<periodos.length; j++) {
        if (await siguiente(grupo, (inicial+j)%periodos.length)) break;
      }
    }
    if (nuevas.length === antes) break;
  }
  console.table(nuevas.map(({id,titulo,anio,edad,generos}) => ({id,titulo,anio,edad,generos:generos.join(', ')})));
  if (preparar && nuevas.length === limite) {
    fs.writeFileSync(archivoJSON, JSON.stringify(nuevas, null, 2)+'\n', 'utf8');
    console.log(`JSON preparado: ${nuevas.length} peliculas. No se guardaron peliculas en MongoDB.`);
  } else if (preparar) {
    throw new Error(`Solo se encontraron ${nuevas.length}/${limite}. No se escribio un JSON nuevo ni se insertaron peliculas.`);
  } else {
    console.log(`Vista previa: ${nuevas.length}. No se guardaron peliculas.`);
  }
}

importar().catch(error => { informarError(error); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());