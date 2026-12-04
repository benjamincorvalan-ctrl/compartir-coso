import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { obtenerPeliculas } from "../api/client";
import { Cargando, MensajeError } from "../components/EstadoUI";

const SECCIONES_GENERO = [
  { id: "accion", titulo: "Acción" },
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

const normalizar = (texto) =>
  (texto || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

function CarruselGenero({ seccion, peliculas }) {
  const carruselRef = useRef(null);

  const desplazar = (distancia) => {
    if (carruselRef.current) {
      carruselRef.current.scrollBy({ left: distancia, behavior: "smooth" });
    }
  };

  return (
    <section className="bloque-genero" data-seccion-genero={seccion.id}>
      <h2 className="titulo-genero">{seccion.titulo}</h2>
      <div className="carrusel-caja">
        <button
          type="button"
          className="flecha"
          aria-label="Desplazar izquierda"
          onClick={() => desplazar(-280)}
        >
          ‹
        </button>

        <div className="carrusel" ref={carruselRef}>
          {peliculas.map((peli) => {
            let claseEdad = "badge-edad badge-te";
            let textoEdad = "TE";
            if (peli.edad >= 18) {
              claseEdad = "badge-edad badge-18";
              textoEdad = "+18";
            } else if (peli.edad >= 14) {
              claseEdad = "badge-edad badge-14";
              textoEdad = "+14";
            }

            return (
              <Link
                key={peli.id}
                to={`/pelicula/${peli.id}`}
                className="tarjeta tarjeta-catalogo"
              >
                <span className={claseEdad}>{textoEdad}</span>
                <img
                  src={peli.poster || "/logo.png"}
                  alt={`Portada de ${peli.titulo}`}
                  loading="lazy"
                />
                <span>
                  {peli.titulo} ({peli.anio})
                </span>
              </Link>
            );
          })}
        </div>

        <button
          type="button"
          className="flecha"
          aria-label="Desplazar derecha"
          onClick={() => desplazar(280)}
        >
          ›
        </button>
      </div>
    </section>
  );
}

export default function Catalogo() {
  const [peliculas, setPeliculas] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [genero, setGenero] = useState("todos");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  const cargarPeliculas = async () => {
    try {
      setCargando(true);
      setError(null);
      const data = await obtenerPeliculas();
      setPeliculas(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarPeliculas();
  }, []);

  const textoNormalizado = normalizar(busqueda.trim());

  const seccionesVisibles =
    genero === "todos"
      ? SECCIONES_GENERO
      : SECCIONES_GENERO.filter((sec) => sec.id === genero);

  const seccionesConPeliculas = seccionesVisibles
    .map((sec) => {
      const items = peliculas.filter((p) => {
        const perteneceGenero = p.generos && p.generos.includes(sec.id);
        const coincideTexto = normalizar(p.titulo).includes(textoNormalizado);
        return perteneceGenero && coincideTexto;
      });
      return { ...sec, items };
    })
    .filter((sec) => sec.items.length > 0);

  return (
    <>
      <Link
        className="volver-inicio-superior"
        to="/"
        aria-label="Volver al inicio"
      >
        <span aria-hidden="true">←</span> Inicio
      </Link>

      <header className="cabecera">
        <h1>Catálogo de Películas</h1>
        <p>Explora por género o busca tu película favorita</p>
      </header>

      <nav className="barra" aria-label="Filtros del catálogo">
        <input
          type="search"
          aria-label="Buscar película"
          placeholder="Buscar película..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />

        <select
          aria-label="Filtrar por género"
          value={genero}
          onChange={(e) => setGenero(e.target.value)}
        >
          <option value="todos">Todos los géneros</option>
          {SECCIONES_GENERO.map((sec) => (
            <option key={sec.id} value={sec.id}>
              {sec.titulo}
            </option>
          ))}
        </select>
      </nav>

      <main className="contenedor-principal">
        {cargando && <Cargando mensaje="Cargando catálogo de películas..." />}
        {error && (
          <MensajeError mensaje={error} onReintentar={cargarPeliculas} />
        )}

        {!cargando && !error && seccionesConPeliculas.length === 0 && (
          <p className="mensaje-carrusel">
            No se encontraron películas con esos filtros.
          </p>
        )}

        {!cargando &&
          !error &&
          seccionesConPeliculas.map((sec) => (
            <CarruselGenero
              key={sec.id}
              seccion={sec}
              peliculas={sec.items}
            />
          ))}
      </main>

      <footer className="pie-pagina">
        <Link to="/about">Más información sobre la página</Link>
        <p>&copy; 2026 CineBit — Películas Épicas</p>
      </footer>
    </>
  );
}