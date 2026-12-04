import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  obtenerLista,
  obtenerMisListas,
  quitarPeliculaLista,
  eliminarLista
} from "../api/client";
import { Cargando, MensajeError, EstadoVacio } from "../components/EstadoUI";

export default function ListaDetalle() {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();

  const [lista, setLista] = useState(null);
  const [esPropietario, setEsPropietario] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const cargarLista = async () => {
      try {
        setCargando(true);
        setError("");

        const datos = await obtenerLista(id);
        setLista(datos);

        try {
          const misListas = await obtenerMisListas();

          setEsPropietario(
            misListas.some((l) => l._id === id)
          );
        } catch {
          setEsPropietario(false);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setCargando(false);
      }
    };

    cargarLista();
  }, [id]);

  const manejarQuitarPelicula = async (peliculaId) => {
    if (!window.confirm("¿Quieres quitar esta película de la lista?")) {
      return;
    }

    try {
      await quitarPeliculaLista(id, peliculaId);

      setLista((actual) => ({
        ...actual,
        peliculas: actual.peliculas.filter(
          (peli) => peli.id !== peliculaId
        )
      }));
    } catch (err) {
      setError(err.message);
    }
  };

  const manejarEliminarLista = async () => {
    if (!window.confirm("¿Seguro que quieres eliminar esta lista?")) {
      return;
    }

    try {
      await eliminarLista(id);
      navigate("/perfil");
    } catch (err) {
      setError(err.message);
    }
  };

  if (cargando) {
    return <Cargando mensaje="Cargando lista..." />;
  }

  if (error && !lista) {
    return <MensajeError mensaje={error} />;
  }

  if (!lista) {
    return <EstadoVacio mensaje="No se encontró esta lista." />;
  }

  return (
    <main className="pagina-interna">
      <div className="contenedor-perfil">
        <Link
          to={location.state?.desdePerfil || "/perfil"}
          className="volver-inicio-superior"
        >
          ← Volver al perfil
        </Link>

        <section className="seccion-perfil">
          <h1 className="titulo-seccion-perfil">
            {lista.nombre}
          </h1>

          {esPropietario && (
            <p>
              {lista.publica ? "Lista pública" : "Lista privada"}
            </p>
          )}

          {lista.descripcion && (
            <p>{lista.descripcion}</p>
          )}

          {esPropietario && (
            <button
              type="button"
              onClick={manejarEliminarLista}
            >
              Eliminar lista
            </button>
          )}

          {error && <p role="alert">{error}</p>}

          {lista.peliculas.length === 0 ? (
            <EstadoVacio mensaje="Esta lista todavía no tiene películas." />
          ) : (
            <div className="grid-favoritos">
              {lista.peliculas.map((peli) => (
                <article
                  key={peli.id}
                  className="tarjeta-perfil-item"
                >
                  <Link to={`/pelicula/${peli.id}`}>
                    <img
                      src={peli.poster}
                      alt={`Afiche de ${peli.titulo}`}
                    />
                    <p
                      style={{
                        padding: "8px",
                        margin: "4px",
                        fontWeight: "bold"
                      }}
                    >
                      {peli.titulo}
                    </p>
                  </Link>

                  {esPropietario && (
                    <button
                      type="button"
                      className="btn-quitar-favorito"
                      onClick={() =>
                        manejarQuitarPelicula(peli.id)
                      }
                    >
                      Quitar de la lista
                    </button>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}