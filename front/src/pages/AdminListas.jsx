import { useEffect, useMemo, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import {
  obtenerListasAdmin,
  eliminarListaAdmin
} from "../api/client";

export default function AdminListas({ rolActivo, comprobandoSesion }) {
  const [listas, setListas] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (comprobandoSesion || rolActivo !== "admin") return;

    obtenerListasAdmin()
      .then((datos) => setListas(datos))
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  }, [rolActivo, comprobandoSesion]);

  const listasFiltradas = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();

    if (!termino) return listas;

    return listas.filter((lista) =>
      (lista.nombre || "").toLowerCase().includes(termino) ||
      (lista.usuario || "").toLowerCase().includes(termino) ||
      (lista.descripcion || "").toLowerCase().includes(termino)
    );
  }, [listas, busqueda]);

  async function eliminarLista(id) {
    const confirmar = window.confirm(
      "¿Estás seguro de que deseas eliminar esta lista?"
    );

    if (!confirmar) return;

    try {
      setError("");
      await eliminarListaAdmin(id);

      setListas((actuales) =>
        actuales.filter((lista) => lista._id !== id)
      );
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
        <h1>GESTIÓN DE LISTAS</h1>
        <p className="sobre-eslogan">
          Administración de las listas creadas en CineBit.
        </p>
        <p>
          Desde aquí puedes consultar las listas de los usuarios,
          revisar sus películas y eliminar listas cuando sea necesario.
        </p>
      </section>

      <section className="sobre-funciones">
        <h2>LISTAS REGISTRADAS</h2>

        <p>
          Total de listas: <strong>{listas.length}</strong>
        </p>

        <input
          className="busqueda-admin"
          type="search"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar por nombre, usuario o descripción..."
          aria-label="Buscar listas"
        />

        {cargando && <p>Cargando listas...</p>}

        {error && <p role="alert">{error}</p>}

        {!cargando && !error && listasFiltradas.length === 0 && (
          <p>No se encontraron listas.</p>
        )}

        <div className="funciones-grid">
          {listasFiltradas.map((lista) => (
            <article className="funcion-tarjeta" key={lista._id}>
              <span className="funcion-icono" aria-hidden="true">
                📋
              </span>

              <h3>{lista.nombre}</h3>

              <p>
                Propietario: <strong>{lista.usuario}</strong>
              </p>

              <p>
                {lista.descripcion || "Sin descripción."}
              </p>

              <p>
                Privacidad: <strong>{lista.publica ? "Pública" : "Privada"}</strong>
              </p>

              <p>
                Películas: <strong>{lista.peliculas.length}</strong>
              </p>

              {lista.peliculas.length > 0 && (
                <div>
                  <p><strong>Contenido:</strong></p>

                  {lista.peliculas.map((pelicula) => (
                    <p key={pelicula.id}>
                      🎬 {pelicula.titulo} ({pelicula.anio || "Año desconocido"})
                    </p>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={() => eliminarLista(lista._id)}
              >
                Eliminar lista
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