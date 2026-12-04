import { useEffect, useMemo, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import {
  obtenerResenasAdmin,
  actualizarResenaAdmin,
  eliminarResenaAdmin
} from "../api/client";

export default function AdminResenas({ rolActivo, comprobandoSesion }) {
  const [resenas, setResenas] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [editando, setEditando] = useState(null);
  const [puntuacion, setPuntuacion] = useState(5);
  const [texto, setTexto] = useState("");
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (comprobandoSesion || rolActivo !== "admin") return;

    obtenerResenasAdmin()
      .then((datos) => setResenas(datos))
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  }, [rolActivo, comprobandoSesion]);

  const resenasFiltradas = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();

    if (!termino) return resenas;

    return resenas.filter((resena) =>
      (resena.usuario || "").toLowerCase().includes(termino) ||
      (resena.pelicula?.titulo || resena.peliculaId || "")
        .toLowerCase()
        .includes(termino) ||
      (resena.texto || "").toLowerCase().includes(termino)
    );
  }, [resenas, busqueda]);

  function comenzarEdicion(resena) {
    setEditando(resena._id);
    setPuntuacion(resena.puntuacion);
    setTexto(resena.texto);
    setError("");
  }

  function cancelarEdicion() {
    setEditando(null);
    setPuntuacion(5);
    setTexto("");
  }

  async function guardarEdicion(id) {
    try {
      setGuardando(true);
      setError("");

      const resultado = await actualizarResenaAdmin(id, {
        puntuacion,
        texto
      });

      setResenas((actuales) =>
        actuales.map((resena) =>
          resena._id === id
            ? { ...resena, ...resultado.resena }
            : resena
        )
      );

      cancelarEdicion();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  }

  async function eliminarResena(id) {
    const confirmar = window.confirm(
      "¿Estás seguro de que deseas eliminar esta reseña?"
    );

    if (!confirmar) return;

    try {
      setError("");
      await eliminarResenaAdmin(id);

      setResenas((actuales) =>
        actuales.filter((resena) => resena._id !== id)
      );

      if (editando === id) cancelarEdicion();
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
        <h1>GESTIÓN DE RESEÑAS</h1>
        <p className="sobre-eslogan">
          Administración de las reseñas publicadas en CineBit.
        </p>
        <p>
          Desde aquí puedes consultar, editar y eliminar cualquier reseña.
        </p>
      </section>

      <section className="sobre-funciones">
        <h2>RESEÑAS PUBLICADAS</h2>

        <p>
          Total de reseñas: <strong>{resenas.length}</strong>
        </p>

        <input
          className="busqueda-admin"
          type="search"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar por usuario, película o texto..."
          aria-label="Buscar reseñas"
        />

        {cargando && <p>Cargando reseñas...</p>}

        {error && <p role="alert">{error}</p>}

        {!cargando && !error && resenasFiltradas.length === 0 && (
          <p>No se encontraron reseñas.</p>
        )}

        <div className="funciones-grid">
          {resenasFiltradas.map((resena) => (
            <article className="funcion-tarjeta" key={resena._id}>
              <span className="funcion-icono" aria-hidden="true">
                💬
              </span>

              <h3>
                {resena.pelicula?.titulo || resena.peliculaId}
              </h3>

              <p>
                Usuario: <strong>{resena.usuario}</strong>
              </p>

              {editando === resena._id ? (
                <>
                  <label>
                    Puntuación:
                    <select
                      value={puntuacion}
                      onChange={(e) => setPuntuacion(Number(e.target.value))}
                    >
                      {[1, 2, 3, 4, 5].map((valor) => (
                        <option key={valor} value={valor}>
                          {valor} estrellas
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Texto de la reseña:
                    <textarea
                      value={texto}
                      onChange={(e) => setTexto(e.target.value)}
                      maxLength={2000}
                      rows={5}
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => guardarEdicion(resena._id)}
                    disabled={guardando}
                  >
                    {guardando ? "Guardando..." : "Guardar cambios"}
                  </button>

                  <button
                    type="button"
                    onClick={cancelarEdicion}
                    disabled={guardando}
                  >
                    Cancelar
                  </button>
                </>
              ) : (
                <>
                  <p>
                    Puntuación: <strong>{resena.puntuacion}/5</strong>
                  </p>

                  <p>{resena.texto}</p>

                  <button
                    type="button"
                    onClick={() => comenzarEdicion(resena)}
                  >
                    Editar reseña
                  </button>

                  <button
                    type="button"
                    onClick={() => eliminarResena(resena._id)}
                  >
                    Eliminar reseña
                  </button>
                </>
              )}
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