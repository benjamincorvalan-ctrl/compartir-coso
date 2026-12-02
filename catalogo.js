const SECCIONES_GENERO = [ // Arreglo que almacena un arreglo de objetos
  { id: "accion", titulo: "Acción" }, // Esta estructura permite que el programa sepa que debe crear una sección (en este caso llamada Acción) cuando existan películas pertenecientes a ese género
  { id: "animacion", titulo: "Animación" },
  { id: "aventura", titulo: "Aventura" },
  { id: "cienciaficcion", titulo: "Ciencia Ficción" },
  { id: "comedia", titulo: "Comedia" },
  { id: "drama", titulo: "Drama" },
  { id: "fantasia", titulo: "Fantasía" },
  { id: "musical", titulo: "Musical" },
  { id: "romance", titulo: "Romance" },
  { id: "suspenso", titulo: "Suspenso" },
  { id: "terror", titulo: "Terror" }
];

const contenedor = document.getElementById("catalogoCarruseles"); 
const inputBusqueda = document.getElementById("inputBusqueda");
const selectGenero = document.getElementById("selectGenero");
const mensajeVacio = document.getElementById("mensajeVacio");

function normalizar(texto) { // Facilita la búsqueda de las películas, quitando acentos y mayúsculas
  return (texto || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function construirCatalogo() {
  if (!contenedor || typeof PELICULAS === "undefined") return; // Se verifica que exista el contenedor donde se mostrarán las películas y comprueba que la constante PELICULAS esté definida
  contenedor.innerHTML = ""; // Limpia el contenido del contenedor para evitar que se acumulen elementos anteriores

  SECCIONES_GENERO.forEach(sec => { // Recorre todos los elementos del arreglo
    const pelisDelGenero = PELICULAS.filter(p => p.generos.includes(sec.id)); // sec representa el objeto que se está procesando, filter busca dentro del arreglo las películas que pertenecen a ese género
    if (pelisDelGenero.length === 0) return; // Si no existen películas para ese género, no se crea la sección y se pasa al siguiente

    // Crea la sección del género, JS comienza a crear elementos HTML dinámicamente
    const section = document.createElement("section"); // Crea una sección HTML
    section.className = "bloque-genero"; // Se le asigna una clase del CSS
    section.dataset.seccionGenero = sec.id; // Almacena el identificador del género como un atributo data-seccion-genero

    const h2 = document.createElement("h2"); // Se crea un encabezado
    h2.className = "titulo-genero"; // Se le asigna una clase
    h2.textContent = sec.titulo; // Establece su texto con el nombre del género

    const carruselCaja = document.createElement("div"); // Crea el contenedor general del carrusel
    carruselCaja.className = "carrusel-caja";

    // Botones visuales y funcionales para el correcto funcionamiento del carrusel
    const btnIzq = document.createElement("button");
    btnIzq.className = "flecha";
    btnIzq.type = "button";
    btnIzq.textContent = "‹";
    btnIzq.setAttribute("aria-label", "Desplazar izquierda");

    const carrusel = document.createElement("div");
    carrusel.className = "carrusel";

    const btnDer = document.createElement("button");
    btnDer.className = "flecha";
    btnDer.type = "button";
    btnDer.textContent = "›";
    btnDer.setAttribute("aria-label", "Desplazar derecha");

    // Se establece qué es lo que sucede cuando el usuario presiona alguna de las flechas: se desplaza el contenido del carrusel horizontalmente
    btnIzq.onclick = () => carrusel.scrollBy(-280, 0);
    btnDer.onclick = () => carrusel.scrollBy(280, 0);

    // Crea las tarjetas de las películas
    pelisDelGenero.forEach(peli => {
      const tarjeta = document.createElement("a"); // Crea un enlace HTML
      tarjeta.className = "tarjeta tarjeta-catalogo"; // Asigna las clases del CSS para todo lo visual
      tarjeta.href = `pelicula.html?id=${peli.id}`; // Establece el destino al que llevará la tarjeta cuando el usuario haga clic
      tarjeta.dataset.titulo = normalizar(peli.titulo); // Almacena el título normalizado para facilitar las búsquedas
      tarjeta.dataset.genero = peli.generos.join(" "); // Almacena los géneros de la película 

      // Etiqueta de edad en la esquina superior derecha
      const badge = document.createElement("span");
      if (peli.edad >= 18) {
        badge.className = "badge-edad badge-18";
        badge.textContent = "+18";
      } else if (peli.edad >= 14) {
        badge.className = "badge-edad badge-14";
        badge.textContent = "+14";
      } else {
        badge.className = "badge-edad badge-te";
        badge.textContent = "TE";
      }

      // Agrega el póster y el título
      const img = document.createElement("img");
      img.src = peli.poster; // Establece la dirección de la imagen
      img.alt = "Portada de " + peli.titulo; // Proporciona un texto alternativo para describirla
      img.loading = "lazy"; // Permite que las imágenes se carguen de manera diferida

      const spanTitulo = document.createElement("span"); // Se crea un elemento que muestra el nombre y el año de estreno de la película
      spanTitulo.textContent = `${peli.titulo} (${peli.anio})`;

      // Se incorporan todos los elementos de la tarjeta
      tarjeta.append(badge, img, spanTitulo); // append agrega varios elementos a la tarjeta
      carrusel.appendChild(tarjeta); // appendChild incorpora la tarjeta al carrusel
    });

    // Se agregan las flechas y el carrusel a su contenedor, el título y el contenedor de la sección
    carruselCaja.append(btnIzq, carrusel, btnDer);
    section.append(h2, carruselCaja);
    contenedor.appendChild(section);
  });
}

// Controla qué películas aparecen en pantalla según la búsqueda y el género seleccionado por el usuario
function filtrarCatalogo() {
  const texto = normalizar(inputBusqueda.value.trim()); // Obtiene el texto escrito por el usuario, eliminando los espacios en blanco al principio y final del texto
  const genero = selectGenero.value; // Obtiene el género seleccionado

  const bloques = document.querySelectorAll(".bloque-genero"); // Obtiene todos los elementos HTML que tengan la clase bloque-genero
  let totalPelisVisibles = 0; // Comienza en 0 y permite contar cuántas películas quedan visibles después de aplicar los filtros deseados

  bloques.forEach(bloque => { // Recorre las secciones del catálogo
    const seccionGenero = bloque.dataset.seccionGenero; // Obtiene el género de cada sección

    if (genero !== "todos" && seccionGenero !== genero) { // Si el género seleccionado es distinto a "todos", y este es distinto al de la sección
      bloque.classList.add("oculto"); // Agrega la clase para esconder toda la sección
      return;
    }

    // Obtiene todas las tarjetas de películas que están dentro de la sección actual
    const tarjetas = bloque.querySelectorAll(".tarjeta-catalogo");
    let visiblesEnBloque = 0; // Se crea un contador para registrar cuántas películas quedan visibles en esa sección

    tarjetas.forEach(tarjeta => {
      const titulo = tarjeta.dataset.titulo; // Obtiene el nombre normalizado de la película
      const coincideTexto = titulo.includes(texto); // Comprueba si el título contiene lo que escribió el usuario

      if (coincideTexto) { // Si el título coincide con el texto buscado
        tarjeta.classList.remove("oculto"); // Elimina la clase que escondía la tarjeta
        visiblesEnBloque++; // Aumenta el contador de películas visibles de esa sección
        totalPelisVisibles++; // Aumenta el contador general de resultados
      } else {
        tarjeta.classList.add("oculto"); // Oculta la tarjeta que no coincide con la búsqueda
      }
    });

    bloque.classList.toggle("oculto", visiblesEnBloque === 0); // Oculta la sección completa si no quedó ninguna película visible dentro de ella
  });

  mensajeVacio.hidden = totalPelisVisibles > 0; // Muestra el mensaje de aviso si no existen películas visibles en todo el catálogo
}

construirCatalogo(); // Ejecuta la función que crea los carruseles y las tarjetas de las películas cuando se carga el archivo de JS
inputBusqueda.addEventListener("input", filtrarCatalogo); // El evento ejecuta filtrarCatalogo cada vez que el usuario escribe o modifica el contenido del buscador
selectGenero.addEventListener("change", filtrarCatalogo); // Detecta cambios en la selección de la lista desplegable de géneros