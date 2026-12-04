import { Fragment, useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  obtenerPeliculaPorId,
  obtenerResenas,
  crearResena,
  editarResena,
  eliminarResena,
  obtenerPerfil,
  alternarFavorito,
  obtenerMisListas,
  agregarPeliculaLista
} from "../api/client";
import { Cargando, MensajeError, EstadoVacio } from "../components/EstadoUI";

function formatearTrailer(url) {
  if (!url) return "";
  try {
    const trailer = new URL(url);
    const videoId =
      trailer.hostname === "youtu.be"
        ? trailer.pathname.slice(1)
        : ["www.youtube.com", "youtube.com", "m.youtube.com"].includes(trailer.hostname)
          ? trailer.searchParams.get("v") || trailer.pathname.match(/^\/embed\/([^/]+)$/)?.[1]
          : null;
    if (videoId && /^[A-Za-z0-9_-]{11}$/.test(videoId)) {
      return `https://www.youtube.com/embed/${videoId}`;
    }
  } catch {
    return url.replace("watch?v=", "embed/");
  }
  return url.replace("watch?v=", "embed/");
}

function obtenerEdadUsuario(fechaStr) {
  if (!fechaStr) return 99;
  const hoy = new Date();
  const nac = new Date(fechaStr.includes("T") ? fechaStr : `${fechaStr}T00:00:00`);
  if (isNaN(nac.getTime())) return 99;
  let edad = hoy.getFullYear() - nac.getFullYear();
  const mes = hoy.getMonth() - nac.getMonth();
  if (mes < 0 || (mes === 0 && hoy.getDate() < nac.getDate())) {
    edad--;
  }
  return edad;
}

function SelectorEstrellas({ nombre, valor, onChange }) {
  return (
    <div className="star-rating" role="radiogroup" aria-label="Calificación en estrellas">
      {[5, 4, 3, 2, 1].map((num) => {
        const inputId = `${nombre}-${num}`;
        return (
          <Fragment key={num}>
            <input
              type="radio"
              id={inputId}
              name={nombre}
              value={num}
              checked={valor === num}
              onChange={() => onChange(num)}
            />
            <label htmlFor={inputId} title={`${num} estrella${num > 1 ? "s" : ""}`}>
              ★
            </label>
          </Fragment>
        );
      })}
    </div>
  );
}

export default function PeliculaDetalle({ usuarioActivo }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const origen = location.state?.from || (window.history.length > 1 ? "historial" : "/catalogo");
  const textoVolver =
    origen === "/"
      ? "Inicio"
      : origen === "/perfil"
        ? "Perfil"
        : origen === "/catalogo"
          ? "Catálogo"
          : "Volver";

  const [pelicula, setPelicula] = useState(null);
  const [resenas, setResenas] = useState([]);
  const [esFavorita, setEsFavorita] = useState(false);
  const [misListas, setMisListas] = useState([]);
  const [listaSeleccionada, setListaSeleccionada] = useState("");
  const [mensajeLista, setMensajeLista] = useState("");
  const [errorLista, setErrorLista] = useState("");
  const [guardandoLista, setGuardandoLista] = useState(false);
  const [fechaNacimiento, setFechaNacimiento] = useState("");
  const [resenasDesbloqueadas, setResenasDesbloqueadas] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  // Formulario nueva reseña
  const [estrellas, setEstrellas] = useState(0);
  const [texto, setTexto] = useState("");
  const [errorForm, setErrorForm] = useState("");
  const [enviando, setEnviando] = useState(false);

  // Estado de edición
  const [editandoId, setEditandoId] = useState(null);
  const [editEstrellas, setEditEstrellas] = useState(5);
  const [editTexto, setEditTexto] = useState("");

  const cargarDatos = async () => {
    try {
      setCargando(true);
      setError(null);
      setResenasDesbloqueadas(false);
      const [peliData, resenasData] = await Promise.all([
        obtenerPeliculaPorId(id),
        obtenerResenas(id)
      ]);
      setPelicula(peliData);
      setResenas(resenasData);

      if (usuarioActivo) {
        const perfil = await obtenerPerfil(usuarioActivo);
        setEsFavorita(perfil.favoritos.some((f) => f.id === id));
        const fecha = perfil.fechaNacimiento || localStorage.getItem("userBirthdate") || "";
        setFechaNacimiento(fecha);
        if (fecha) localStorage.setItem("userBirthdate", fecha);
      } else {
        setEsFavorita(false);
        setFechaNacimiento("");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  const cargarMisListas = async () => {
  if (!usuarioActivo) {
    setMisListas([]);
    return;
  }

  try {
    const listas = await obtenerMisListas();
    setMisListas(listas);
  } catch (err) {
    setErrorLista(err.message);
  }
};

  const manejarAgregarALista = async () => {
  if (!listaSeleccionada) {
    setErrorLista("Primero debes seleccionar una lista.");
    return;
  }

  const lista = misListas.find(
    (l) => l._id === listaSeleccionada
  );

  if (lista?.peliculas.some((p) => p.id === id)) {
    setMensajeLista("Esta película ya está en esa lista.");
    setErrorLista("");
    return;
  }

  try {
    setGuardandoLista(true);
    setMensajeLista("");
    setErrorLista("");

    await agregarPeliculaLista(listaSeleccionada, id);

    setMensajeLista("¡Película añadida correctamente!");
    await cargarMisListas();
  } catch (err) {
    setErrorLista(err.message);
  } finally {
    setGuardandoLista(false);
  }
};

  useEffect(() => {
    cargarDatos();
    cargarMisListas();
  }, [id, usuarioActivo]);

  const manejarFavorito = async () => {
    try {
      const nuevoEstado = await alternarFavorito(usuarioActivo, id);
      setEsFavorita(nuevoEstado);
    } catch (err) {
      alert(err.message);
    }
  };

  const manejarCrear = async (e) => {
    e.preventDefault();
    setErrorForm("");
    try {
      setEnviando(true);
      const creada = await crearResena({
        peliculaId: id,
        autor: usuarioActivo,
        estrellas,
        texto
      });
      setResenas([creada, ...resenas]);
      setTexto("");
      setEstrellas(0);
    } catch (err) {
      setErrorForm(err.message);
    } finally {
      setEnviando(false);
    }
  };

  const iniciarEdicion = (r) => {
    setEditandoId(r._id);
    setEditEstrellas(r.estrellas);
    setEditTexto(r.texto);
  };

  const guardarEdicion = async (resenaId) => {
    try {
      const actualizada = await editarResena(resenaId, {
        autor: usuarioActivo,
        estrellas: editEstrellas,
        texto: editTexto
      });
      setResenas(resenas.map((r) => (r._id === resenaId ? actualizada : r)));
      setEditandoId(null);
    } catch (err) {
      alert(err.message);
    }
  };

  const manejarEliminar = async (resenaId) => {
    if (!window.confirm("¿Eliminar tu reseña?")) return;
    try {
      await eliminarResena(resenaId, usuarioActivo);
      setResenas(resenas.filter((r) => r._id !== resenaId));
    } catch (err) {
      alert(err.message);
    }
  };

  if (cargando) return <Cargando mensaje="Cargando ficha de película..." />;
  if (error) return <MensajeError mensaje={error} onReintentar={cargarDatos} />;

  const promedio =
    resenas.length > 0
      ? (resenas.reduce((acc, r) => acc + r.estrellas, 0) / resenas.length).toFixed(1)
      : null;

  // Lógica original de restricción por edad (resenas.js + pelicula.html)
  const edadMinima = Number(pelicula.edad || 0);
  const edadUsuario = obtenerEdadUsuario(fechaNacimiento);
  const esMenor = Boolean(usuarioActivo) && edadMinima > 0 && edadUsuario < edadMinima;
  const bloquearVisual = esMenor && !resenasDesbloqueadas;
  const etiquetaEdad = edadMinima === 0 ? "Todo Espectador" : `Clasificación +${edadMinima}`;

  return (
    <div className="pagina-interna">
      <button
        type="button"
        className="volver-inicio-superior"
        onClick={() => {
          if (location.state?.from) {
            navigate(location.state.from);
          } else if (window.history.length > 1) {
            navigate(-1);
          } else {
            navigate("/catalogo");
          }
        }}
        aria-label={`Volver a ${textoVolver}`}
      >
        <span aria-hidden="true">←</span> {textoVolver}
      </button>

      <header className="cabecera">
        <h1>{pelicula.titulo} ({pelicula.anio})</h1>
        <p>{etiquetaEdad} · {pelicula.generos.join(", ").toUpperCase()}</p>
      </header>

      <main className="detalle-pelicula">
        {/* Columna 1: Portada, promedio, favoritos e IMDb */}
        <section className="ficha">
          <img src={pelicula.poster} alt={`Portada de ${pelicula.titulo}`} />
          <p>Valoración de la comunidad:</p>
          <div className="promedio">
            {promedio ? (
              <>
                <span className="resena-estrellas">
                  {"★".repeat(Math.round(promedio))}
                  <span className="apagadas">{"★".repeat(5 - Math.round(promedio))}</span>
                </span>
                <p className="promedio-texto">{promedio} / 5 · {resenas.length} {resenas.length === 1 ? "reseña" : "reseñas"}</p>
              </>
            ) : (
              <p className="promedio-texto">Aún sin calificaciones</p>
            )}
          </div>

          <div className="ver-ahora" style={{ display: "flex", flexDirection: "column", gap: "16px", marginTop: "14px" }}>
            <button
              type="button"
              className={`boton-favorito ${esFavorita ? "activo" : ""}`}
              onClick={manejarFavorito}
              disabled={!usuarioActivo}
            >
              {!usuarioActivo
                ? "❤ Inicia sesión para guardar"
                : esFavorita
                  ? "❤ En tus favoritos"
                  : "♡ Añadir a favoritos"}
            </button>

            {pelicula.imdb && (
              <a href={pelicula.imdb} target="_blank" rel="noopener noreferrer">
                Ver en IMDb
              </a>
            )}
          </div>
          {usuarioActivo && (
            <div style={{ marginTop: "16px" }}>
              <h3>Añadir a una lista</h3>

              {misListas.length === 0 ? (
              <p>Todavía no tienes listas. Puedes crear una desde tu perfil.</p>
              ) : (
            <>
              <select
                value={listaSeleccionada}
                onChange={(e) => {
                setListaSeleccionada(e.target.value);
                setMensajeLista("");
                setErrorLista("");
                }}
                style={{ margin: "4px", padding: "8px" }}
              >
              <option value="">Selecciona una lista</option>
                {misListas.map((lista) => (
                  <option key={lista._id} value={lista._id}>
                    {lista.nombre}
                  </option>
                ))}
                </select>
              <button
                type="button"
                className="btn-revelar"
                onClick={manejarAgregarALista}
                disabled={guardandoLista || !listaSeleccionada}
                style={{ margin: "4px" }}
              >
              {guardandoLista ? "Guardando..." : "Añadir película"}
              </button>
              </>
              )}
              {mensajeLista && (
                <p role="status">{mensajeLista}</p>
              )}
              {errorLista && (
              <p role="alert">{errorLista}</p>
              )}
            </div>
          )}
        </section>

        {/* Columna 2: Tráiler y Sinopsis (siempre visibles sin importar la edad) */}
        <section className="panel-trailer">
          <h2>Tráiler Oficial</h2>
          <div className="video-responsive">
            <iframe
              src={formatearTrailer(pelicula.trailer)}
              title={`Tráiler de ${pelicula.titulo}`}
              allowFullScreen
            />
          </div>
          <div className="sinopsis">
            <h3>Sinopsis</h3>
            <p>{pelicula.sinopsis}</p>
          </div>
        </section>

        {/* Columna 3: Reseñas con filtro visual por edad */}
        <section
          className="resenas"
          id="filtro-edad-contenedor"
          data-edad={edadMinima}
          style={{ position: "relative" }}
        >
          <h2>Reseñas de la comunidad</h2>

          {/* Capa de bloqueo visual por edad (misma estructura de pelicula.html y resenas.js) */}
          <div id="overlayOjo" className={`overlay-ojo ${bloquearVisual ? "" : "oculto"}`}>
            <p><strong>Contenido restringido por edad</strong></p>
            <p className="advertencia-contenido">
              Las reseñas de esta película están ocultas porque superan tu clasificación de edad.
            </p>
            <button
              type="button"
              className="btn-revelar"
              onClick={() => setResenasDesbloqueadas(true)}
            >
              Ver de todas formas
            </button>
          </div>

          {usuarioActivo && !esMenor ? (
            <form id="formResena" onSubmit={manejarCrear}>
              <p className="etiqueta-estrellas">Tu calificación ({usuarioActivo}):</p>
              <SelectorEstrellas
                nombre="rating-nueva"
                valor={estrellas}
                onChange={(num) => {
                  setEstrellas(num);
                  setErrorForm("");
                }}
              />

              {errorForm && <p className="error-resena" role="alert">{errorForm}</p>}

              <label htmlFor="texto-resena" className="oculto">Tu opinión</label>
              <textarea
                id="texto-resena"
                rows="3"
                placeholder="Escribe tu opinión sobre la película..."
                value={texto}
                onChange={(e) => setTexto(e.target.value)}
                required
              />

              <button type="submit" disabled={enviando}>
                {enviando ? "Publicando..." : "Publicar reseña"}
              </button>
            </form>
          ) : (
            <p id="avisoResena" className="advertencia-contenido">
              {usuarioActivo && esMenor ? (
                <>
                  <strong>Publicación restringida:</strong> Tu cuenta no cumple con la edad mínima para esta película.
                </>
              ) : (
                <>
                  Inicia sesión para escribir una reseña. <Link to="/">Ir a iniciar sesión</Link>
                </>
              )}
            </p>
          )}

          <div
            id="listaResenas"
            className={bloquearVisual ? "reseñas-bloqueadas" : ""}
            style={{ marginTop: "16px" }}
          >
            {resenas.length === 0 ? (
              <EstadoVacio mensaje="Aún no hay reseñas. ¡Sé el primero!" />
            ) : (
              resenas.map((r) => (
                <article key={r._id} className="resena">
                  <div className="resena-cabecera">
                    <strong>
                      <Link to={`/perfil/${encodeURIComponent(r.autor)}`}>
                        {r.autor}
                      </Link>
                    </strong>
                    {r.createdAt && (
                      <span className="resena-fecha">
                        {new Date(r.createdAt).toLocaleDateString("es-CL")}
                      </span>
                    )}
                  </div>

                  {editandoId === r._id ? (
                    <div style={{ marginTop: "8px" }}>
                      <SelectorEstrellas
                        nombre={`rating-edit-${r._id}`}
                        valor={editEstrellas}
                        onChange={setEditEstrellas}
                      />
                      <textarea
                        rows="2"
                        value={editTexto}
                        onChange={(e) => setEditTexto(e.target.value)}
                      />
                      <button
                        type="button"
                        onClick={() => guardarEdicion(r._id)}
                        style={{ marginRight: "6px" }}
                      >
                        Guardar
                      </button>
                      <button type="button" onClick={() => setEditandoId(null)}>
                        Cancelar
                      </button>
                    </div>
                  ) : (
                    <>
                      <span className="resena-estrellas">
                        {"★".repeat(r.estrellas)}
                        <span className="apagadas">{"★".repeat(5 - r.estrellas)}</span>
                      </span>
                      <p>{r.texto}</p>

                      {usuarioActivo === r.autor && (
                        <div style={{ marginTop: "8px", display: "flex", gap: "8px" }}>
                          <button type="button" onClick={() => iniciarEdicion(r)}>
                            Editar
                          </button>
                          <button type="button" onClick={() => manejarEliminar(r._id)}>
                            Eliminar
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </article>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  );
}