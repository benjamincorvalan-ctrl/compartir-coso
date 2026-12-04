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


// SOLICITAR LISTAS

async function solicitarListas(ruta = "", opciones = {}) {
  const res = await fetch(`${API_URL}/listas${ruta}`, {
    ...opciones,
    credentials: "include",
    headers: {
      "Content-Type": "application/json"
    }
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || "Error al gestionar las listas.");
  }

  return data;
}

// CREAR LISTA

export async function crearLista({ nombre, descripcion = "", publica = false }) {
  const data = await solicitarListas("", {
    method: "POST",
    body: JSON.stringify({ nombre, descripcion, publica })
  });

  return data.lista;
}

// CONSULTAR MIS LISTAS

export async function obtenerMisListas() {
  const data = await solicitarListas("/mis-listas");
  return data.listas;
}

// CONSULTAR LISTAS PÚBLICAS DE UN USUARIO

export async function obtenerListasUsuario(usuario) {
  const data = await solicitarListas(
    `/usuario/${encodeURIComponent(usuario)}`
  );

  return data.listas;
}

// CONSULTAR UNA LISTA

export async function obtenerLista(id) {
  const data = await solicitarListas(
    `/${encodeURIComponent(id)}`
  );

  return data.lista;
}

// EDITAR LISTA

export async function editarLista(id, cambios) {
  const data = await solicitarListas(
    `/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: JSON.stringify(cambios)
    }
  );

  return data.lista;
}

// AÑADIR PELÍCULA A UNA LISTA

export async function agregarPeliculaLista(id, peliculaId) {
  const data = await solicitarListas(
    `/${encodeURIComponent(id)}/peliculas`,
    {
      method: "POST",
      body: JSON.stringify({ peliculaId })
    }
  );

  return data.peliculas;
}

// QUITAR PELÍCULA DE UNA LISTA

export async function quitarPeliculaLista(id, peliculaId) {
  const data = await solicitarListas(
    `/${encodeURIComponent(id)}/peliculas/${encodeURIComponent(peliculaId)}`,
    {
      method: "DELETE"
    }
  );

  return data.peliculas;
}

// ELIMINAR LISTA

export async function eliminarLista(id) {
  await solicitarListas(
    `/${encodeURIComponent(id)}`,
    {
      method: "DELETE"
    }
  );
}

// SOLICITUDES ADMINISTRATIVAS

async function solicitarUsuariosAdmin(ruta, opciones = {}) {
  const res = await fetch(`${API_URL}/usuarios/admin${ruta}`, {
    ...opciones,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...opciones.headers
    }
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || "Error al gestionar los usuarios.");
  }

  return data;
}

// CONSULTAR TODOS LOS USUARIOS (ADMIN)

export async function obtenerUsuariosAdmin() {
  const data = await solicitarUsuariosAdmin("");
  return data.usuarios;
}

// CONSULTAR PERFIL COMPLETO (ADMIN)

export async function obtenerUsuarioAdmin(id) {
  return await solicitarUsuariosAdmin(`/${encodeURIComponent(id)}`);
}

// EDITAR PERFIL (ADMIN)

export async function actualizarUsuarioAdmin(id, cambios) {
  return await solicitarUsuariosAdmin(
    `/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: JSON.stringify(cambios)
    }
  );
}

// ELIMINAR PERFIL (ADMIN)

export async function eliminarUsuarioAdmin(id) {
  return await solicitarUsuariosAdmin(
    `/${encodeURIComponent(id)}`,
    {
      method: "DELETE"
    }
  );
}

// SOLICITUDES ADMINISTRATIVAS DE RESEÑAS

async function solicitarResenasAdmin(ruta, opciones = {}) {
  const res = await fetch(`${API_URL}/resenas/admin${ruta}`, {
    ...opciones,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...opciones.headers
    }
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || "Error al gestionar las reseñas.");
  }

  return data;
}

// CONSULTAR TODAS LAS RESEÑAS (ADMIN)

export async function obtenerResenasAdmin() {
  return await solicitarResenasAdmin("");
}

// EDITAR CUALQUIER RESEÑA (ADMIN)

export async function actualizarResenaAdmin(id, cambios) {
  return await solicitarResenasAdmin(
    `/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: JSON.stringify(cambios)
    }
  );
}

// ELIMINAR CUALQUIER RESEÑA (ADMIN)

export async function eliminarResenaAdmin(id) {
  return await solicitarResenasAdmin(
    `/${encodeURIComponent(id)}`,
    {
      method: "DELETE"
    }
  );
}

// SOLICITUDES ADMINISTRATIVAS DE LISTAS

async function solicitarListasAdmin(ruta, opciones = {}) {
  const res = await fetch(`${API_URL}/listas/admin${ruta}`, {
    ...opciones,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...opciones.headers
    }
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || "Error al gestionar las listas.");
  }

  return data;
}

// CONSULTAR TODAS LAS LISTAS (ADMIN)

export async function obtenerListasAdmin() {
  const data = await solicitarListasAdmin("");
  return data.listas;
}

// ELIMINAR CUALQUIER LISTA (ADMIN)

export async function eliminarListaAdmin(id) {
  return await solicitarListasAdmin(
    `/${encodeURIComponent(id)}`,
    {
      method: "DELETE"
    }
  );
}

// SOLICITUDES ADMINISTRATIVAS DE PELÍCULAS

async function solicitarPeliculasAdmin(ruta, opciones = {}) {
  const res = await fetch(`${API_URL}/peliculas/admin${ruta}`, {
    ...opciones,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...opciones.headers
    }
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || "Error al gestionar las películas.");
  }

  return data;
}

// CONSULTAR TODAS LAS PELÍCULAS (ADMIN)
export async function obtenerPeliculasAdmin() {
  const data = await solicitarPeliculasAdmin("");
  return data.peliculas;
}

// CREAR PELÍCULA (ADMIN)
export async function crearPeliculaAdmin(pelicula) {
  return await solicitarPeliculasAdmin("", {
    method: "POST",
    body: JSON.stringify(pelicula)
  });
}

// EDITAR PELÍCULA (ADMIN)
export async function actualizarPeliculaAdmin(id, cambios) {
  return await solicitarPeliculasAdmin(
    `/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: JSON.stringify(cambios)
    }
  );
}

// ELIMINAR PELÍCULA (ADMIN)
export async function eliminarPeliculaAdmin(id) {
  return await solicitarPeliculasAdmin(
    `/${encodeURIComponent(id)}`,
    {
      method: "DELETE"
    }
  );
}