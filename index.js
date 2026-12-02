// CINEBIT: inicio, carruseles, búsqueda y recomendaciones.
// Utiliza el catálogo de peliculas.js y las reseñas actuales de localStorage.
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const peliculas = typeof PELICULAS !== 'undefined' ? PELICULAS : [];
  const normalizar = texto => String(texto || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const enlace = p => 'pelicula.html?id=' + encodeURIComponent(p.id);
  const nombresGeneros = {accion:'Acción', animacion:'Animación', aventura:'Aventura', cienciaficcion:'Ciencia ficción', comedia:'Comedia', drama:'Drama', fantasia:'Fantasía', musical:'Musical', romance:'Romance', suspenso:'Suspenso', terror:'Terror'};

  function leer(clave) {
    try { return JSON.parse(localStorage.getItem(clave) || '{}') || {}; }
    catch { return {}; }
  }
  function lista(valor) { return Array.isArray(valor) ? valor : []; }
  function nota(r) {
    const n = Number(r.estrellas);
    return Number.isInteger(n) && n >= 1 && n <= 5 ? n : 0;
  }
  function resenasDe(todas, id) {
    return lista(todas[id]).filter(r => r && !r.eliminada && !r.oculta && r.estado !== 'eliminada' && r.estado !== 'oculta');
  }
  function edadActual() {
    const sesion = localStorage.getItem('sesion');
    if (!sesion) return 0; // invitados: solo reseñas aptas para todo espectador
    const f = localStorage.getItem('userBirthdate') || leer('usuarios')[sesion]?.fechaNacimiento;
    if (!f) return 0;
    const nac = new Date(f.includes('T') ? f : f + 'T00:00:00');
    const hoy = new Date();
    if (isNaN(nac.getTime()) || nac > hoy) return 0;
    let edad = hoy.getFullYear() - nac.getFullYear();
    if (hoy.getMonth() < nac.getMonth() || (hoy.getMonth() === nac.getMonth() && hoy.getDate() < nac.getDate())) edad--;
    return edad;
  }
  function estadisticas() {
    const todas = leer('resenas');
    return peliculas.map(p => {
      const resenas = resenasDe(todas, p.id);
      const notas = resenas.map(nota).filter(Boolean);
      return {...p, resenas, cantidad: resenas.length, promedio: notas.length ? notas.reduce((a,b) => a+b,0) / notas.length : null};
    });
  }
  function coincide(p) {
    const texto = normalizar($('inputBusqueda').value.trim());
    const genero = $('selectGenero').value;
    return normalizar(p.titulo + ' ' + p.anio).includes(texto) && (genero === 'todos' || p.generos.includes(genero));
  }
  function elemento(tag, clase, texto) {
    const e = document.createElement(tag);
    if (clase) e.className = clase;
    if (texto !== undefined) e.textContent = texto;
    return e;
  }
  function estrellas(valor) {
    const e = elemento('span', 'inicio-estrellas');
    const n = Math.max(0, Math.min(5, Math.round(valor || 0)));
    e.setAttribute('aria-label', valor == null ? 'Sin calificaciones' : valor.toFixed(1) + ' de 5 estrellas');
    e.append(elemento('span', '', '★'.repeat(n)), elemento('span','apagadas','☆'.repeat(5-n)));
    return e;
  }
  function tarjeta(p) {
    const a = elemento('a','tarjeta');
    a.href = enlace(p);
    const img = elemento('img');
    img.src = p.poster; img.alt = 'Portada de ' + p.titulo; img.loading = 'lazy';
    const titulo = elemento('span','inicio-titulo-peli', `${p.titulo} (${p.anio})`);
    const generos = elemento('span','inicio-generos', p.generos.map(g => nombresGeneros[g] || g).join(' · '));
    const valoracion = elemento('span','nota-media');
    valoracion.append(estrellas(p.promedio), elemento('span','',p.promedio == null ? 'Sin calificaciones' : `${p.promedio.toFixed(1)} / 5`));
    a.append(img, titulo, valoracion, generos);
    return a;
  }
  function dibujarCarrusel(id, pelis, mensaje) {
    const caja = $(id);
    caja.replaceChildren();
    if (!pelis.length) { caja.append(elemento('p','inicio-vacio',mensaje)); return; }
    const anterior = elemento('button','flecha','‹');
    const siguiente = elemento('button','flecha','›');
    anterior.type = siguiente.type = 'button';
    anterior.setAttribute('aria-label','Desplazar películas a la izquierda');
    siguiente.setAttribute('aria-label','Desplazar películas a la derecha');
    const pista = elemento('div','carrusel');
    pista.tabIndex = 0;
    pista.setAttribute('aria-label','Carrusel de películas');
    pelis.forEach(p => pista.append(tarjeta(p)));
    anterior.onclick = () => pista.scrollBy({left:-Math.max(100,pista.clientWidth * .8)});
    siguiente.onclick = () => pista.scrollBy({left:Math.max(100,pista.clientWidth * .8)});
    caja.append(anterior,pista,siguiente);
  }
  const porNota = (a,b) => (b.promedio ?? -1) - (a.promedio ?? -1) || b.cantidad - a.cantidad;
  const porPopularidad = (a,b) => b.cantidad - a.cantidad || porNota(a,b);

  // Recomendaciones sencillas: géneros de favoritos y reseñas propias de 4 o 5 estrellas.
  function recomendar(base, filtradas) {
    const usuario = localStorage.getItem('sesion');
    const favoritos = usuario ? lista(leer('favoritos_cinebit')[usuario]) : [];
    const gustos = new Map();
    const conocidas = new Set();
    base.forEach(p => {
      const propias = usuario ? p.resenas.filter(r => r.autor === usuario) : [];
      if (propias.length || favoritos.includes(p.id)) conocidas.add(p.id);
      const peso = (favoritos.includes(p.id) ? 2 : 0) + (propias.some(r => nota(r) >= 4) ? 1 : 0);
      if (peso) p.generos.forEach(g => gustos.set(g, (gustos.get(g) || 0) + peso));
    });
    const puntuacion = p => p.generos.reduce((s,g) => s + (gustos.get(g) || 0),0);
    const candidatas = filtradas.filter(p => !conocidas.has(p.id));
    const afines = candidatas.filter(p => puntuacion(p) > 0).sort((a,b) => puntuacion(b)-puntuacion(a) || porNota(a,b));
    $('detalleRecomendadas').textContent = afines.length ? 'Según tus géneros favoritos y tus mejores calificaciones.' : 'Explora nuevas películas; tus favoritos y calificaciones ayudarán a personalizar esta sección.';
    return (afines.length ? afines : [...candidatas].sort(porPopularidad)).slice(0,12);
  }

  // aun no se incorporan los likes, se ordenan por estrellas pormientras.
  function likes(r) {
    if (Array.isArray(r.likes)) return r.likes.length;
    return typeof r.likes === 'number' && r.likes >= 0 ? r.likes : 0;
  }
  // Mostrar siete reseñas al inicio y ampliar la lista de siete en siete.
  const RESENAS_POR_CARGA = 7;
  let limiteResenas = RESENAS_POR_CARGA;
  let sesionResenas = localStorage.getItem('sesion');
  const botonCargarResenas = elemento('button', 'boton-cargar-resenas', 'Cargar más ↓');
  botonCargarResenas.type = 'button';
  botonCargarResenas.setAttribute('aria-controls', 'resenasPopulares');
  botonCargarResenas.hidden = true;
  $('resenasPopulares').after(botonCargarResenas);
  botonCargarResenas.addEventListener('click', () => {
    limiteResenas += RESENAS_POR_CARGA;
    dibujarResenas(estadisticas());
  });

  function dibujarResenas(base) {
    // Al cambiar de usuario se vuelve al límite inicial y se aplica su filtro de edad.
    const sesion = localStorage.getItem('sesion');
    if (sesion !== sesionResenas) {
      sesionResenas = sesion;
      limiteResenas = RESENAS_POR_CARGA;
    }
    const contenedor = $('resenasPopulares');
    contenedor.replaceChildren();
    const edad = edadActual();
    const disponibles = base.filter(p => Number(p.edad || 0) <= edad)
      .flatMap(p => p.resenas.filter(r => typeof r.texto === 'string' && r.texto.trim()).map(r => ({p,r})));
    const hayLikes = disponibles.some(({r}) => likes(r) > 0);
    disponibles.sort((a,b) => likes(b.r)-likes(a.r) || nota(b.r)-nota(a.r));
    $('detalleResenas').textContent = disponibles.length ? (hayLikes ? 'Las más apoyadas por la comunidad.' : 'Destacadas según sus estrellas.') : '';
    botonCargarResenas.hidden = disponibles.length <= limiteResenas;
    if (!disponibles.length) {
      contenedor.append(elemento('p','inicio-vacio','Aún no hay reseñas disponibles. ¡Explora una película y comparte tu opinión!'));
      return;
    }
    disponibles.slice(0,limiteResenas).forEach(({p,r}) => {
      const card = elemento('article','inicio-resena');
      const a = elemento('a','',p.titulo); a.href = enlace(p);
      const texto = r.texto.trim();
      const autor = elemento('small','',`Por ${r.autor || 'Usuario'}${hayLikes ? ' · ♥ ' + likes(r) : ''}`);
      card.append(a,estrellas(nota(r) || null),elemento('p','',texto.length > 150 ? texto.slice(0,147) + '…' : texto),autor);
      contenedor.append(card);
    });
  }
  // El filtro aleatorio es independiente del buscador de los carruseles.
  // Elegir un género no lo aplica hasta apretar "Aplicar filtros".
  let generoAleatorio = 'todos';
  function candidatasAleatorias() {
    return peliculas.filter(p => generoAleatorio === 'todos' || p.generos.includes(generoAleatorio));
  }
  function actualizarAleatoria() {
    const cantidad = candidatasAleatorias().length;
    $('botonAleatoria').disabled = cantidad === 0;
    const genero = nombresGeneros[generoAleatorio] || generoAleatorio;
    $('estadoFiltroAleatoria').textContent = cantidad === 0
      ? 'No hay películas disponibles con este filtro.'
      : generoAleatorio === 'todos' ? '' : 'Filtro activo: ' + genero;
  }
  $('aplicarFiltrosAleatoria').addEventListener('click', () => {
    generoAleatorio = $('generoAleatoria').value;
    actualizarAleatoria();
    $('filtrosAleatoria').open = false;
    $('resumenFiltrosAleatoria').focus();
  });
  // Al volver a abrir los filtros, mostrar la selección realmente aplicada.
  $('resumenFiltrosAleatoria').addEventListener('click', () => {
    if (!$('filtrosAleatoria').open) $('generoAleatoria').value = generoAleatorio;
  });

  // Curiosidades relacionadas con películas del catálogo (curiosidades puntuales x ahora). Se recorren sin repetición consecutiva.
  const curiosidades = [
    {id:'coraline', texto:'Coraline utiliza la técnica de stop motion: se fotografían figuras físicas en posiciones ligeramente distintas para crear la ilusión de movimiento.'},
    {id:'shrek', texto:'Shrek fue la primera película en ganar el Óscar a mejor película de animación, en la ceremonia de 2002.'},
    {id:'toy-story', texto:'Toy Story fue el primer largometraje animado realizado íntegramente por computadora.'},
    {id:'jurassic', texto:'Jurassic Park combinó dinosaurios animatrónicos con imágenes generadas por computadora para dar vida a sus criaturas.'},
    {id:'coco', texto:'Coco está inspirada en la tradición mexicana del Día de Muertos, una celebración que honra la memoria de quienes han fallecido.'}
  ];
  let indiceCuriosidad = 0;
  function mostrarCuriosidad() {
    const dato = curiosidades[indiceCuriosidad];
    const peli = peliculas.find(p => p.id === dato.id);
    $('curiosidadTexto').textContent = dato.texto;
    const ficha = $('curiosidadFicha');
    ficha.hidden = !peli;
    if (peli) {
      ficha.href = enlace(peli);
      $('curiosidadPeli').textContent = peli.titulo + ' (' + peli.anio + ')';
      $('curiosidadPoster').hidden = !peli.poster;
      if (peli.poster) $('curiosidadPoster').src = peli.poster;
      $('curiosidadPoster').alt = 'Portada de ' + peli.titulo;
    }
  }
  $('curiosidadPoster').addEventListener('error', () => { $('curiosidadPoster').hidden = true; });
  $('otraCuriosidad').addEventListener('click', () => {
    indiceCuriosidad = (indiceCuriosidad + 1) % curiosidades.length;
    mostrarCuriosidad();
  });
  mostrarCuriosidad();

  // Estadísticas reales del catálogo y de localStorage, sin valores de ejemplo.
  function actualizarNumeros(base) {
    const ids = new Set(peliculas.map(p => p.id));
    const usuarios = leer('usuarios');
    const favoritos = Object.values(leer('favoritos_cinebit')).reduce((total, valor) =>
      total + new Set(lista(valor).filter(id => ids.has(id))).size, 0);
    const valores = {
      totalPeliculas: ids.size,
      totalUsuarios: Object.keys(usuarios).length,
      totalResenas: base.reduce((total, p) => total + p.resenas.filter(r => typeof r.texto === 'string' && r.texto.trim()).length, 0),
      totalFavoritos: favoritos
    };
    Object.entries(valores).forEach(([id, valor]) => { $(id).textContent = valor.toLocaleString('es-CL'); });
  }

  function actualizarInicio() {
    const base = estadisticas();
    actualizarAleatoria();
    actualizarNumeros(base);
    const visibles = base.filter(coincide);
    const populares = [...visibles].sort(porPopularidad);
    const valoradas = visibles.filter(p => p.promedio != null).sort(porNota);
    $('detallePopulares').textContent = populares.some(p => p.cantidad) ? 'Ordenadas por cantidad de reseñas.' : 'Explora el catálogo mientras llegan las primeras reseñas.';
    $('detallePositivas').textContent = valoradas.length ? 'Según el promedio de estrellas de la comunidad.' : 'Todavía no hay calificaciones. Estas películas esperan tu opinión.';
    dibujarCarrusel('cajaPopulares',populares,'No hay películas que coincidan con tu búsqueda.');
    dibujarCarrusel('cajaPositivas',valoradas.length ? valoradas.slice(0,12) : populares.slice(0,12),'No hay películas disponibles con estos filtros.');
    dibujarCarrusel('cajaRecomendadas',recomendar(base,visibles),'No hay recomendaciones disponibles con estos filtros.');
    dibujarResenas(base);
    $('inicioEstado').textContent = !peliculas.length ? 'No se pudo cargar el catálogo. Revisa peliculas.js.' : !visibles.length ? 'Prueba otro título o género.' : '';
  }
  $('inputBusqueda').addEventListener('input', actualizarInicio);
  $('selectGenero').addEventListener('change', actualizarInicio);
  $('botonAleatoria').addEventListener('click',() => {
    const candidatas = candidatasAleatorias();
    if (candidatas.length) window.location.href = enlace(candidatas[Math.floor(Math.random()*candidatas.length)]);
  });

// Inicio de sesión conectado al backend.

const form = $('formLogin');
const msg = $('mensaje');

function mostrarSesion() {
  const actual = localStorage.getItem('sesion');

  form.hidden = !!actual;
  $('perfil').hidden = !actual;
  $('botonRincon').hidden = !actual;
  $('salir').hidden = !actual;
  $('invitado').hidden = !!actual;

  $('titulo-login').textContent = actual
    ? 'Hola, ' + actual
    : 'Inicia sesión';

  $('resumenSesion').textContent =
    (actual || 'Iniciar sesión') + ' ▾';
}

form.onsubmit = async e => {
  e.preventDefault();

  const u = $('usuario').value.trim();
  const c = $('clave').value;

  msg.textContent = 'Comprobando datos...';

  try {
    const respuesta = await fetch(
      'http://localhost:3000/api/login',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          usuario: u,
          clave: c
        })
      }
    );

    const datos = await respuesta.json();

    if (!respuesta.ok) {
      msg.textContent =
        datos.error || 'Usuario o contraseña incorrectos.';
      return;
    }

    localStorage.setItem('sesion', datos.usuario.usuario);

    // No guardamos la contraseña ni su hash en localStorage.
    localStorage.removeItem('contraseña');
    localStorage.removeItem('userBirthdate');

    msg.textContent = '';

    mostrarSesion();
    $('sesionCaja').open = false;
    actualizarInicio();

  } catch (error) {
    console.error('Error al iniciar sesión:', error);
    msg.textContent = 'No se pudo conectar con el servidor.';
  }
};

$('salir').onclick = () => {
  localStorage.removeItem('sesion');
  localStorage.removeItem('userBirthdate');
  localStorage.removeItem('contraseña');

  mostrarSesion();
  actualizarInicio();
};

$('invitado').onclick = () => {
  window.location.href = 'user.html';
};

$('perfil').onclick = () => {
  window.location.href = 'user.html';
};

mostrarSesion();
actualizarInicio();

// Actualización al regresar desde una ficha
// o si cambian datos en otra pestaña.
window.addEventListener('pageshow', () => {
  mostrarSesion();
  actualizarInicio();
});

window.addEventListener('storage', () => {
  mostrarSesion();
  actualizarInicio();
});
})();
