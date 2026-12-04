const API_URL = "http://localhost:3000/api";

// ===== CENSURA DE PALABRAS =====

const palabrasProhibidas = [
  "mierda",
  "puta",
  "wea",
  "conchetumare",
  "maricon"
];

export function censurarTexto(texto) {
  let textoFiltrado = texto;

  palabrasProhibidas.forEach((palabra) => {
    const regex = new RegExp(palabra, "gi");

    textoFiltrado = textoFiltrado.replace(
      regex,
      "❤︎".repeat(palabra.length)
    );
  });

  return textoFiltrado;
}

// ===== PELÍCULAS (DESDE MONGODB) =====

export async function obtenerPeliculas() {
  const res = await fetch(`${API_URL}/peliculas`);

  if (!res.ok) {
    throw new Error("Error al cargar las películas desde el servidor.");
  }

  return res.json();
}

export async function obtenerPeliculaPorId(id) {
  const res = await fetch(`${API_URL}/peliculas/${id}`);

  if (!res.ok) {
    throw new Error("Película no encontrada.");
  }

  return res.json();
}

// ===== USUARIOS Y AUTENTICACIÓN =====

export async function registrarUsuario({
  usuario, correo, clave, fechaNacimiento
}) {
  const res = await fetch(`${API_URL}/usuarios`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({
      usuario: usuario.trim(),
      correo: (correo || `${usuario.trim().toLowerCase()}@cinebit.cl`).trim(),
      clave,
      fechaNac: fechaNacimiento
    })
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || "No se pudo crear la cuenta.");
  }

  if (fechaNacimiento) {
    localStorage.setItem(
      "userBirthdate",
      String(fechaNacimiento).slice(0, 10)
    );
  }

  return data.usuario;
}

export async function iniciarSesion({ usuario, clave }) {
  const res = await fetch(`${API_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({
      usuario: usuario.trim(),
      clave
    })
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || "Usuario o contraseña incorrectos.");
  }

  if (data.usuario?.fechaNacimiento) {
    localStorage.setItem(
      "userBirthdate",
      String(data.usuario.fechaNacimiento).slice(0, 10)
    );
  }

  return data.usuario;
}

export async function obtenerSesionActiva() {
  const res = await fetch(`${API_URL}/login/sesion`, {
    credentials: "include"
  });

  if (!res.ok) return null;

  const data = await res.json();

  if (data.usuario?.fechaNacimiento) {
    localStorage.setItem(
      "userBirthdate",
      String(data.usuario.fechaNacimiento).slice(0, 10)
    );
  }

  return data.usuario;
}

export async function cerrarSesionBackend() {
  localStorage.removeItem("userBirthdate");

  await fetch(`${API_URL}/login/logout`, {
    method: "POST",
    credentials: "include"
  }).catch(() => {});
}


// ===== PERFIL, DESCRIPCIÓN Y FAVORITOS (MONGODB) =====

// CONSULTAR PERFIL PÚBLICO

export async function obtenerPerfil(usuario) {
  if (!usuario) {
    throw new Error("Nombre de usuario no válido.");
  }

  const res = await fetch(
    `${API_URL}/usuarios/${encodeURIComponent(usuario)}`,
    { credentials: "include" }
  );

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || "No se pudo cargar el perfil.");
  }

  return {
    usuario: data.usuario,
    fechaCreacion: data.fechaCreacion,
    descripcion: data.descripcion || "",
    favoritos: data.favoritos || [],
    resenas: (data.resenas || []).map((r) => adaptarResena(r))
  };
}

// ACTUALIZAR DESCRIPCIÓN PERSONAL

export async function actualizarDescripcion(usuario, descripcion) {
  if (!usuario) {
    throw new Error("Inicia sesión para editar tu descripción.");
  }

  const limpia = censurarTexto(
    String(descripcion || "").trim()
  );

  const res = await fetch(`${API_URL}/usuarios/perfil`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({
      descripcion: limpia
    })
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || "No se pudo actualizar la descripción.");
  }

  return data.descripcion;
}

// AÑADIR O QUITAR FAVORITOS

export async function alternarFavorito(usuario, peliculaId) {
  if (!usuario) {
    throw new Error("Inicia sesión para guardar favoritos.");
  }

  const res = await fetch(`${API_URL}/usuarios/perfil/favoritos`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ peliculaId })
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || "No se pudo actualizar favoritos.");
  }

  return data.favoritos.includes(peliculaId);
}

// ESTADÍSTICAS GENERALES

export async function obtenerEstadisticas() {
  const res = await fetch(`${API_URL}/usuarios/estadisticas`);

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || "No se pudieron cargar las estadísticas.");
  }

  return data;
}

// ===== RESEÑAS (DESDE MONGODB) =====

function adaptarResena(resena, autor = "") {
  return {
    ...resena,
    autor: resena.usuarioId?.usuario || autor,
    estrellas: resena.puntuacion,
    texto: typeof resena.texto === "string"
      ? censurarTexto(resena.texto)
      : resena.texto
  };
}

async function solicitarResenas(ruta = "", opciones = {}) {
  const res = await fetch(`${API_URL}/resenas${ruta}`, {
    ...opciones,
    credentials: "include",
    headers: {
      "Content-Type": "application/json"
    }
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || "Error al gestionar las reseñas.");
  }

  return data;
}

// CONSULTAR RESEÑAS

export async function obtenerResenas(peliculaId = null) {
  if (peliculaId) {
    const data = await solicitarResenas(
      `/${encodeURIComponent(peliculaId)}`
    );

    return data.resenas.map((r) => adaptarResena(r));
  }

  const data = await solicitarResenas();

  return data.map((r) => adaptarResena(r));
}

// CREAR RESEÑA

export async function crearResena({
  peliculaId, autor, estrellas, texto
}) {
  const data = await solicitarResenas("", {
    method: "POST",
    body: JSON.stringify({
      peliculaId,
      puntuacion: Number(estrellas),
      texto: typeof texto === "string"
        ? censurarTexto(texto.trim())
        : texto
    })
  });

  return adaptarResena(data.resena, autor);
}

// EDITAR RESEÑA

export async function editarResena(
  id, { autor, estrellas, texto }
) {
  const data = await solicitarResenas(
    `/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      body: JSON.stringify({
        puntuacion: Number(estrellas),
        texto: typeof texto === "string"
          ? censurarTexto(texto.trim())
          : texto
      })
    }
  );

  return adaptarResena(data.resena, autor);
}

// ELIMINAR RESEÑA

export async function eliminarResena(id) {
  await solicitarResenas(
    `/${encodeURIComponent(id)}`,
    {
      method: "DELETE"
    }
  );
}