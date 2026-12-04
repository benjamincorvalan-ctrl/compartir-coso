import { useEffect, useMemo, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import {
  obtenerPeliculasAdmin,
  crearPeliculaAdmin,
  actualizarPeliculaAdmin,
  eliminarPeliculaAdmin
} from "../api/client";

const formularioInicial = {
  id: "",
  url: "",
  titulo: "",
  anio: "",
  generos: "",
  edad: "0",
  poster: "",
  trailer: "",
  imdb: "",
  sinopsis: ""
};

export default function AdminPeliculas({ rolActivo, comprobandoSesion }) {
  const [peliculas, setPeliculas] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [formulario, setFormulario] = useState(formularioInicial);
  const [peliculaEditando, setPeliculaEditando] = useState(null);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  useEffect(() => {
    if (comprobandoSesion || rolActivo !== "admin") return;

    obtenerPeliculasAdmin()
      .then((datos) => setPeliculas(datos))
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  }, [rolActivo, comprobandoSesion]);

  const peliculasFiltradas = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();

    if (!termino) return peliculas;

    return peliculas.filter((pelicula) =>
      (pelicula.titulo || "").toLowerCase().includes(termino) ||
      (pelicula.id || "").toLowerCase().includes(termino) ||
      (pelicula.generos || []).some((genero) =>
        genero.toLowerCase().includes(termino)
      )
    );
  }, [peliculas, busqueda]);

  function cambiarCampo(e) {
    const { name, value } = e.target;

    setFormulario((actual) => ({
      ...actual,
      [name]: value
    }));
  }

  function abrirCrear() {
    setFormulario(formularioInicial);
    setPeliculaEditando(null);
    setMostrarFormulario(true);
    setError("");
    setMensaje("");
  }

  function abrirEditar(pelicula) {
    setFormulario({
      id: pelicula.id,
      url: pelicula.url,
      titulo: pelicula.titulo,
      anio: String(pelicula.anio),
      generos: pelicula.generos.join(", "),
      edad: String(pelicula.edad),
      poster: pelicula.poster,
      trailer: pelicula.trailer,
      imdb: pelicula.imdb,
      sinopsis: pelicula.sinopsis
    });

    setPeliculaEditando(pelicula.id);
    setMostrarFormulario(true);
    setError("");
    setMensaje("");
  }

  function cerrarFormulario() {
    setMostrarFormulario(false);
    setPeliculaEditando(null);
    setFormulario(formularioInicial);
  }

  async function guardarPelicula(e) {
    e.preventDefault();

    try {
      setGuardando(true);
      setError("");
      setMensaje("");

      const datos = {
        ...formulario,
        anio: Number(formulario.anio),
        edad: Number(formulario.edad),
        generos: formulario.generos
          .split(",")
          .map((genero) => genero.trim())
          .filter(Boolean)
      };

      if (peliculaEditando) {
        const respuesta = await actualizarPeliculaAdmin(
          peliculaEditando,
          datos
        );

        const actualizada = respuesta.pelicula;

        setPeliculas((actuales) =>
          actuales.map((pelicula) =>
            pelicula.id === peliculaEditando
              ? actualizada
              : pelicula
          )
        );

        setMensaje("Película actualizada correctamente.");
      } else {
        const respuesta = await crearPeliculaAdmin(datos);

        setPeliculas((actuales) =>
          [...actuales, respuesta.pelicula].sort((a, b) =>
            a.titulo.localeCompare(b.titulo)
          )
        );

        setMensaje("Película creada correctamente.");
      }

      cerrarFormulario();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  }

  async function eliminarPelicula(id, titulo) {
    const confirmar = window.confirm(
      `¿Estás seguro de que deseas eliminar "${titulo}"? Esta acción también eliminará sus reseñas y la quitará de listas y favoritos.`
    );

    if (!confirmar) return;

    try {
      setError("");
      setMensaje("");

      await eliminarPeliculaAdmin(id);

      setPeliculas((actuales) =>
        actuales.filter((pelicula) => pelicula.id !== id)
      );

      setMensaje("Película eliminada correctamente.");
    } catch (err) {
      setError(err.message);
    }
  }

  if (comprobandoSesion) {
    return (
      <main className="sobre-cinebit">
        <p>Comprobando permisos de administrador...</p>
      </main>
    );
  }

  if (rolActivo !== "admin") {
    return <Navigate to="/" replace />;
  }

  return (
    <main className="sobre-cinebit">
      <section className="sobre-presentacion">
        <h1>GESTIÓN DE PELÍCULAS</h1>

        <p className="sobre-eslogan">
          Administración del catálogo de CineBit.
        </p>

        <p>
          Desde aquí puedes consultar, crear, editar y eliminar
          películas del catálogo.
        </p>
      </section>

      <section className="sobre-funciones">
        <h2>PELÍCULAS REGISTRADAS</h2>

        <p>
          Total de películas: <strong>{peliculas.length}</strong>
        </p>

        <button
          type="button"
          className="admin-peliculas-agregar"
          onClick={abrirCrear}
        >
          Añadir película
        </button>

        <input
          className="busqueda-admin admin-peliculas-busqueda"
          type="search"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar por título, identificador o género..."
          aria-label="Buscar películas"
        />

        {cargando && <p>Cargando películas...</p>}

        {error && <p role="alert">{error}</p>}

        {mensaje && <p role="status">{mensaje}</p>}

        {mostrarFormulario && (
          <form onSubmit={guardarPelicula} className="formulario-admin">
            <h3>
              {peliculaEditando ? "Editar película" : "Crear película"}
            </h3>

            <label htmlFor="admin-id">Identificador</label>
            <input
              id="admin-id"
              name="id"
              value={formulario.id}
              onChange={cambiarCampo}
              required
              disabled={Boolean(peliculaEditando)}
              pattern="[a-z0-9-]+"
              title="Usa únicamente minúsculas, números y guiones."
            />

            <label htmlFor="admin-titulo">Título</label>
            <input
              id="admin-titulo"
              name="titulo"
              value={formulario.titulo}
              onChange={cambiarCampo}
              required
            />

            <label htmlFor="admin-url">URL</label>
            <input
              id="admin-url"
              name="url"
              type="url"
              value={formulario.url}
              onChange={cambiarCampo}
              required
            />

            <label htmlFor="admin-anio">Año</label>
            <input
              id="admin-anio"
              name="anio"
              type="number"
              min="1888"
              max="2100"
              step="1"
              value={formulario.anio}
              onChange={cambiarCampo}
              required
            />

            <label htmlFor="admin-generos">
              Géneros (separados por comas)
            </label>
            <input
              id="admin-generos"
              name="generos"
              value={formulario.generos}
              onChange={cambiarCampo}
              placeholder="Drama, Ciencia ficción"
              required
            />

            <label htmlFor="admin-edad">Clasificación por edad</label>
            <input
              id="admin-edad"
              name="edad"
              type="number"
              min="0"
              max="18"
              step="1"
              value={formulario.edad}
              onChange={cambiarCampo}
              required
            />

            <label htmlFor="admin-poster">Póster (URL)</label>
            <input
              id="admin-poster"
              name="poster"
              type="url"
              value={formulario.poster}
              onChange={cambiarCampo}
              required
            />

            <label htmlFor="admin-trailer">Tráiler (URL)</label>
            <input
              id="admin-trailer"
              name="trailer"
              type="url"
              value={formulario.trailer}
              onChange={cambiarCampo}
              required
            />

            <label htmlFor="admin-imdb">IMDb (URL)</label>
            <input
              id="admin-imdb"
              name="imdb"
              type="url"
              value={formulario.imdb}
              onChange={cambiarCampo}
              required
            />

            <label htmlFor="admin-sinopsis">Sinopsis</label>
            <textarea
              id="admin-sinopsis"
              name="sinopsis"
              value={formulario.sinopsis}
              onChange={cambiarCampo}
              required
              rows="5"
            />

            <button type="submit" disabled={guardando}>
              {guardando ? "Guardando..." : "Guardar película"}
            </button>

            <button
              type="button"
              onClick={cerrarFormulario}
              disabled={guardando}
            >
              Cancelar
            </button>
          </form>
        )}

        {!cargando && !error && peliculasFiltradas.length === 0 && (
          <p>No se encontraron películas.</p>
        )}

        <div className="funciones-grid admin-peliculas-grid">
          {peliculasFiltradas.map((pelicula) => (
            <article className="funcion-tarjeta admin-pelicula-tarjeta" key={pelicula.id}>
              <span className="funcion-icono" aria-hidden="true">
                🎬
              </span>

              {pelicula.poster && (
                <img
                  className="admin-pelicula-poster"
                  src={pelicula.poster}
                  alt={`Póster de ${pelicula.titulo}`}
                  loading="lazy"
                />
              )}

              <h3>{pelicula.titulo}</h3>

              <p>
                Identificador: <strong>{pelicula.id}</strong>
              </p>

              <p>
                Año: <strong>{pelicula.anio}</strong>
              </p>

              <p>
                Géneros: <strong>{pelicula.generos.join(", ")}</strong>
              </p>

              <p>
                Edad: <strong>{pelicula.edad}+</strong>
              </p>

              <p>{pelicula.sinopsis}</p>

              <button
                type="button"
                onClick={() => abrirEditar(pelicula)}
              >
                Editar película
              </button>

              <button
                type="button"
                onClick={() =>
                  eliminarPelicula(pelicula.id, pelicula.titulo)
                }
              >
                Eliminar película
              </button>
            </article>
          ))}
        </div>
      </section>

      <Link to="/admin" className="sobre-volver">
        ← Volver al panel de administración
      </Link>
    </main>
  );
}