document.addEventListener("DOMContentLoaded", () => { // Asegura que los elementos HTML existan antes de intentar acceder a ellos desde JS
  const usuarioActivo = localStorage.getItem("sesion"); // Guarda el nombre del usuario que inició sesión
  const elNombre = document.getElementById("nombre"); // Guarda el elemento HTML donde se muestra el nomnre

  const elInfoExtra = document.getElementById("infoExtraUsuario"); // Guarda el elemento donde se muestra la fecha de nacimiento y otras cosas
  const subtexto = document.getElementById("infoAdmin");
  const contFavoritos = document.getElementById("favorites"); // Guarda el contenedor HTML de las películas favs
  const contReviews = document.getElementById("reviews"); // Guarda el contenedor HTML de las reseñas

  if (!usuarioActivo) { // Comprueba si no existe un usuario con inición sesiada,, si es que no lo hay..
    if (elNombre) elNombre.textContent = "Invitado (Sin sesión iniciada)"; // Se modifica el texto para mostrar que la persona está navegando como invitada
    if (elInfoExtra) { // Permite insertar etiquetas HTML como enlaces, muestra mensajes indicando que es necesario iniciar sesión para las reseñas y todo eso
      elInfoExtra.innerHTML = 'Debes <a href="index.html" class="enlace-dorado">iniciar sesión</a> o <a href="registro.html" class="enlace-dorado">crear una cuenta</a> para ver tu perfil.';
    }
    if (contFavoritos) contFavoritos.innerHTML = '<p class="mensaje-vacio-perfil">Inicia sesión para ver tus películas favoritas.</p>';
    if (contReviews) contReviews.innerHTML = '<p class="mensaje-vacio-perfil">Inicia sesión para ver tus reseñas.</p>';
    return;
  }

  if (elNombre) elNombre.textContent = usuarioActivo; // Si hay una sesión iniciada, se muestra el nombre del usuario activo en el perfil

  const usuarios = JSON.parse(localStorage.getItem("usuarios") || "{}"); // Obtiene los datos de los usuarios guarados
  const datosUsuario = usuarios[usuarioActivo]; // Busca dentro del objeto los datos correspondientes al usuario que inició sesión
  const fechaNac = (datosUsuario && datosUsuario.fechaNacimiento) || localStorage.getItem("userBirthdate"); // Obtiene la fecha de nacimiento del usuario , si no la encuentra en datosUsuario, busca en localStorage

  if (elInfoExtra && fechaNac) { // Si es que si existe un usuario con sesión iniciada, lo muestra en el perfil
    elInfoExtra.textContent = `Fecha de nacimiento: ${fechaNac}`;
  }

  function renderizarFavoritos() { // Recupera las películas favoritas del usuario y las muestra en el perfil
    if (!contFavoritos) return; // Comprueba que exista el contenedor HTML de favoritos

    const todosFavoritos = JSON.parse(localStorage.getItem("favoritos_cinebit") || "{}"); // Recupera todos los favoritos almacenados, después obtiene solo los favoritos correspondientes al usuario actual
    const idsFavoritos = todosFavoritos[usuarioActivo] || [];

    if (idsFavoritos.length === 0) { // Comprueba si la lista de favoritos está vacía, si es que lo está..
      contFavoritos.innerHTML = '<p class="mensaje-vacio-perfil">Aún no has añadido películas a tus favoritos. ¡Explora el catálogo y marca tus preferidas!</p>';
      return;
    }

    const pelisFav = (typeof PELICULAS !== "undefined") // Comprueba que exista la variable PELICULAS
      ? PELICULAS.filter(p => idsFavoritos.includes(p.id)) // Recorre el catálogo y selecciona solamente las películas que cumplen con las que el usuario guardó en favoritas
      : [];

    contFavoritos.innerHTML = pelisFav.map(peli => { // Recorre cada película de la lista
      const etiquetaEdad = peli.edad === 0 ? "TE" : `+${peli.edad}`; // Por cada película, se genera un fragmento de HTML; si la edad 0, muestra TE, en caso contrario, muestra la edad recomendada con un + antes
      const claseEdad = peli.edad >= 18 ? "edad-18" : (peli.edad >= 13 ? "edad-13" : "edad-te"); // 

      return `
        <article class="tarjeta-pelicula tarjeta-perfil-item">
          <a href="pelicula.html?id=${peli.id}"> 
            <span class="insignia-edad ${claseEdad}">${etiquetaEdad}</span>
            <img src="${peli.poster}" alt="Portada de ${peli.titulo}" loading="lazy">
            <div class="info-tarjeta">
              <h3>${peli.titulo}</h3>
              <p>${peli.anio}</p>
            </div>
          </a>
          <button type="button" class="btn-quitar-favorito" onclick="quitarFavoritoPerfil('${peli.id}')">
            Quitar de favoritos
          </button>
        </article>
      `; // Permite acceder a la página de detalles de la película, se muestra el poster de la película. 
    }).join(""); // Une todos los fragmentos de HTML en una sola cadena de texto, sin separadores entre ellos
  }

  // Función para quitar una película de favoritos desde el perfil
  window.quitarFavoritoPerfil = (idPelicula) => { // widow permite que pueda ser llamada la función desde el atributo onclick de los botones HTML
    const todosFavoritos = JSON.parse(localStorage.getItem("favoritos_cinebit") || "{}"); // Recupera nuevamente los favoritos y obtiene la lista del usuario activo
    const lista = todosFavoritos[usuarioActivo] || [];
    todosFavoritos[usuarioActivo] = lista.filter(id => id !== idPelicula); // Crea una nueva lista que mantiene todos los indetificadores
    localStorage.setItem("favoritos_cinebit", JSON.stringify(todosFavoritos)); // Covnierte el objeto de JS  a texto para poder almacenarlo
    renderizarFavoritos(); // Vuelve a ejecutar la función que muestra favoritos para actualizar el perfil altiro, quitando la necesidad de recargar la página
  };

  function renderizarResenasUsuario() { // Busca todas las reseñas escritas por el usuario activo y las muestra en su perfil
    if (!contReviews) return; // Comprueba que exista el contenedor HTML de las reseñas
    const misResenas = []; // misReseñas es un arreglo vacío donde se guardarán las reseñas del usuario
    const listaPeliculas = (typeof PELICULAS !== "undefined") ? PELICULAS : []; // Contiene el catálogo completo

    for (let i = 0; i < localStorage.length; i++) { // Recorre todas las entradas almacenadas en localStorage
      const clave = localStorage.key(i); // Obtiene el nombre de la clave que corresponde y la posición actual
      if (!clave) continue;

      if (clave.startsWith("resenas_") || clave.startsWith("comentarios_")) { // Permite identificar las erntradas de localStorage que podrían contener reseñas de las películas
        const idPeli = clave.replace("resenas_", "").replace("comentarios_", ""); // Elimina los prefijos para obtener el identificador de la película
        if (idPeli === "cinebit") continue; 

        try {
          const items = JSON.parse(localStorage.getItem(clave) || "[]"); // Intenta recuperar la información de la clave y convertirla desde texto a un arreglo de JS
          if (Array.isArray(items)) { // Comprueba que los datos obtenidos sean un arreglo
            const peliObj = listaPeliculas.find(p => p.id === idPeli); // Busca una película correspondiente al identificador
            const tituloPeli = peliObj ? peliObj.titulo : idPeli.toUpperCase(); // En caso de que lo encuentre, obntiene su título, sino, utiliza el identificador convertido a mayúsculas como alternativa

            items.forEach(r => { // Recorre todas las reseñas almacenadas
              const autor = r.usuario || r.autor || r.nombre; // Obtiene el nombre del usuario que escribió la reseña
              if (autor === usuarioActivo) { // Comprueba que la reseña perteneza al usuario activo
                misResenas.push({ // En caso de que coincida, se agrega información al arreglo de misReseñas
                  idPelicula: idPeli, // Guarda el identificador de la película
                  tituloPelicula: tituloPeli, // Guarda el título de la película
                  texto: r.texto || r.comentario || r.contenido || "", // Guarda el contenido escrito en la reseña
                  estrellas: r.rating || r.estrellas || r.puntuacion || null, // Lo mismo :p
                  fecha: r.fecha || "" // Guarda la fecha de publicación de la reseña
                });
              }
            });
          }
        } catch (e) {} // Si hay algún error al momento de interpretar los datos, se captura para evitar que se interrumpa el programa (no muestra información sobre el error ya que está vacío)
      }
    }

    ["resenas_cinebit", "resenas"].forEach(claveGlobal => { // Busca las reseñas almacenadas de forma global
      const raw = localStorage.getItem(claveGlobal); // Obtiene los datos, en caso de que no existan, pasa a la siguiente clave
      if (!raw) return;
      try {
        const obj = JSON.parse(raw); // Convierte los datos almacenados en un objeto JS
        if (obj && typeof obj === "object" && !Array.isArray(obj)) { // Comprueba que exista el arreglo y que sea un objeto (no arreglo)
          Object.keys(obj).forEach(idPeli => { // Obtiene las propiedades del objeto,, todo lo demás sigue casi la misma lógica de antes, La diferencia es que el anterior buscaba reseñas guardadas es claves individuales, este busca reseñas agrupadas dentro de claves globales
            const lista = obj[idPeli];
            if (Array.isArray(lista)) {
              const peliObj = listaPeliculas.find(p => p.id === idPeli);
              const tituloPeli = peliObj ? peliObj.titulo : idPeli.toUpperCase();

              lista.forEach(r => {
                const autor = r.usuario || r.autor || r.nombre;
                if (autor === usuarioActivo) {
                  misResenas.push({
                    idPelicula: idPeli,
                    tituloPelicula: tituloPeli,
                    texto: r.texto || r.comentario || r.contenido || "",
                    estrellas: r.rating || r.estrellas || r.puntuacion || null,
                    fecha: r.fecha || ""
                  });
                }
              });
            }
          });
        }
      } catch (e) {}
    });

    if (misResenas.length === 0) { // Comprueba si es que el usuario no tiene reseñas, si es que no tiene...
      contReviews.innerHTML = '<p class="mensaje-vacio-perfil">Aún no has publicado ninguna reseña.</p>';
      return;
    }

    // Utiliza map para transformar cada reseña en una tarjeta HTML, donde dentro de cada tarjeta se muestra su título, la califiación en estrellas, la fecha de publicaciónm y la reseña en si (texto)
    contReviews.innerHTML = misResenas.map(rev => `
      <div class="tarjeta-resena-perfil">
        <div class="cabecera-resena-perfil">
          <a href="pelicula.html?id=${rev.idPelicula}" class="enlace-dorado">
            ${rev.tituloPelicula}
          </a>
          <span class="meta-resena-perfil">
            ${rev.estrellas ? "★".repeat(Number(rev.estrellas)) : ""} ${rev.fecha}
          </span>
        </div>
        <p class="texto-resena-perfil">${rev.texto}</p>
      </div>
    `).join(""); // Une todas las tarjetas guardadas y las inserta en el contenedor de reseñas
  }

  // Ejecutan las funciones
  renderizarFavoritos();
  renderizarResenasUsuario();
});