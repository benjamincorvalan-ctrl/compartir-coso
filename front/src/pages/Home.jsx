import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "../components/Header";
import { obtenerPeliculas, obtenerResenas, obtenerEstadisticas } from "../api/client";
import { Cargando, MensajeError } from "../components/EstadoUI";

const CURIOSIDADES = [
  {
    id: "coraline",
    texto:
      "Coraline utiliza la técnica de stop motion: se fotografían figuras físicas en posiciones ligeramente distintas para crear la ilusión de movimiento."
  },
  {
    id: "shrek",
    texto:
      "Shrek fue la primera película en ganar el Óscar a mejor película de animación, en la ceremonia de 2002."
  },
  {
    id: "toy-story",
    texto:
      "Toy Story fue el primer largometraje animado realizado íntegramente por computadora."
  },
  {
    id: "jurassic",
    texto:
      "Jurassic Park combinó dinosaurios animatrónicos con imágenes generadas por computadora para dar vida a sus criaturas."
  },
  {
    id: "coco",
    texto:
      "Coco está inspirada en la tradición mexicana del Día de Muertos, una celebración que honra la memoria de quienes han fallecido."
  }
];

const NOMBRES_GENEROS = {
  accion: "Acción",
  animacion: "Animación",
  aventura: "Aventura",
  cienciaficcion: "Ciencia ficción",
  comedia: "Comedia",
  drama: "Drama",
  fantasia: "Fantasía",
  musical: "Musical",
  romance: "Romance",
  suspenso: "Suspenso",
  terror: "Terror"
};

function formatearGeneros(generos) {
  if (!Array.isArray(generos) || generos.length === 0) return "";
  return generos
    .map((g) => NOMBRES_GENEROS[g] || g.charAt(0).toUpperCase() + g.slice(1))
    .join(" · ");
}

function calcularEdadActual(usuarioActivo) {
  if (!usuarioActivo) return 0;
  const f = localStorage.getItem("userBirthdate");
  if (!f) return 99;
  // ... el resto queda igual
  const nac = new Date(f.includes("T") ? f : `${f}T00:00:00`);
  const hoy = new Date();
  if (isNaN(nac.getTime()) || nac > hoy) return 0;
  let edad = hoy.getFullYear() - nac.getFullYear();
  if (
    hoy.getMonth() < nac.getMonth() ||
    (hoy.getMonth() === nac.getMonth() && hoy.getDate() < nac.getDate())
  ) {
    edad--;
  }
  return edad;
}

function CarruselPeliculas({ titulo, subtitulo, idTitulo, peliculas, mensajeVacio }) {
  const carruselRef = useRef(null);

  const desplazar = (direccion) => {
    const el = carruselRef.current;
    if (!el) return;
    const distancia = Math.max(260, el.clientWidth * 0.75);
    el.scrollBy({ left: direccion * distancia, behavior: "smooth" });
  };

  return (
    <section className="inicio-bloque" aria-labelledby={idTitulo}>
      <h2 id={idTitulo}>{titulo}</h2>
      {subtitulo && <p className="inicio-ayuda">{subtitulo}</p>}

      {peliculas.length === 0 ? (
        <p className="inicio-vacio">
          {mensajeVacio || "Aún no hay películas suficientes en esta sección."}
        </p>
      ) : (
        <div className="carrusel-caja">
          <button
            type="button"
            className="flecha"
            aria-label={`Desplazar ${titulo} hacia la izquierda`}
            onClick={() => desplazar(-1)}
          >
            ‹
          </button>

          <div className="carrusel" ref={carruselRef}>
            {peliculas.map((peli) => {
              const textoGeneros = formatearGeneros(peli.generos);
              return (
                <Link key={peli.id} to={`/pelicula/${peli.id}`} className="tarjeta">
                  <img src={peli.poster || "/logo.png"} alt={`Afiche de ${peli.titulo}`} />
                  <span className="inicio-titulo-peli">
                    {peli.titulo} ({peli.anio})
                  </span>
                  <span className="nota-media">
                    {peli.promedio == null ? (
                      "Sin calificaciones"
                    ) : (
                      <>
                        <span className="inicio-estrellas">
                          <span>{"★".repeat(Math.round(peli.promedio))}</span>
                          <span className="apagadas">
                            {"☆".repeat(5 - Math.round(peli.promedio))}
                          </span>
                        </span>
                        <br />
                        {peli.promedio.toFixed(1)} / 5
                      </>
                    )}
                  </span>
                  {textoGeneros && (
                    <span className="inicio-generos">{textoGeneros}</span>
                  )}
                </Link>
              );
            })}
          </div>

          <button
            type="button"
            className="flecha"
            aria-label={`Desplazar ${titulo} hacia la derecha`}
            onClick={() => desplazar(1)}
          >
            ›
          </button>
        </div>
      )}
    </section>
  );
}

export default function Home({ usuarioActivo, rolActivo, onLogin, onLogout }) {
  const [peliculas, setPeliculas] = useState([]);
  const [todasResenas, setTodasResenas] = useState([]);
  const [limiteResenas, setLimiteResenas] = useState(7);
  const [busqueda, setBusqueda] = useState("");
  const [genero, setGenero] = useState("todos");
  const [generoAleatoria, setGeneroAleatoria] = useState("todos");
  const [indiceCuriosidad, setIndiceCuriosidad] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [estadisticas, setEstadisticas] = useState({
      totalUsuarios: 0,
      totalPeliculas: 0,
      totalResenas: 0,
      totalFavoritos: 0
    }
  );
  const navigate = useNavigate();

  const cargar = async () => {
    try {
      setCargando(true);
      setError(null);

      const [dataPelis, dataResenas, dataEstadisticas] = await Promise.all([
        obtenerPeliculas(),
        obtenerResenas(),
        obtenerEstadisticas()
        ]
      );

      setEstadisticas(dataEstadisticas);

      setPeliculas(dataPelis);

      const mapaPeliculas = new Map(
        dataPelis.map((p) => [p.id, p])
      );

      const resenasCompletas = dataResenas
        .filter((r) => mapaPeliculas.has(r.peliculaId))
        .map((r) => {
          const pelicula = mapaPeliculas.get(r.peliculaId);

          return {
            ...r,
            peliculaTitulo: pelicula.titulo,
            peliculaEdad: Number(pelicula.edad || 0)
          };
        });

      setTodasResenas(resenasCompletas);

    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  useEffect(() => {
    setLimiteResenas(7);
  }, [usuarioActivo]);

  const abrirAleatoria = () => {
    const candidatas =
      generoAleatoria === "todos"
        ? peliculas
        : peliculas.filter((p) => p.generos && p.generos.includes(generoAleatoria));

    if (candidatas.length === 0) return;
    const elegida = candidatas[Math.floor(Math.random() * candidatas.length)];
    navigate(`/pelicula/${elegida.id}`);
  };

  const peliculasConStats = peliculas.map((p) => {
    const resPeli = todasResenas.filter((r) => r.peliculaId === p.id);
    const notas = resPeli.map((r) => Number(r.estrellas)).filter((n) => n >= 1 && n <= 5);
    const promedio = notas.length
      ? notas.reduce((a, b) => a + b, 0) / notas.length
      : null;
    return { ...p, cantidadResenas: resPeli.length, promedio };
  });

  const filtradas = peliculasConStats.filter((p) => {
    const coincideTexto = p.titulo.toLowerCase().includes(busqueda.toLowerCase());
    const coincideGenero = genero === "todos" || (p.generos && p.generos.includes(genero));
    return coincideTexto && coincideGenero;
  });

  const populares = [...filtradas]
    .sort((a, b) => b.cantidadResenas - a.cantidadResenas || (b.promedio ?? -1) - (a.promedio ?? -1))
    .slice(0, 12);

  const UMBRAL_MEJOR_VALORADAS = 3.5;
  const mejorValoradas = filtradas
    .filter((p) => p.promedio != null && p.promedio >= UMBRAL_MEJOR_VALORADAS)
    .sort((a, b) => (b.promedio ?? -1) - (a.promedio ?? -1))
    .slice(0, 12);

  const recomendadas = filtradas.slice().reverse().slice(0, 12);

  const edadUsuario = calcularEdadActual(usuarioActivo);
  const resenasDisponibles = todasResenas
    .filter((r) => r.peliculaEdad <= edadUsuario && r.texto && r.texto.trim())
    .sort((a, b) => Number(b.estrellas || 0) - Number(a.estrellas || 0));

  const curiosidadActual = CURIOSIDADES[indiceCuriosidad];
  const peliCuriosidad = peliculas.find((p) => p.id === curiosidadActual.id);

  return (
    <div className="pagina-inicio">
      <Header usuarioActivo={usuarioActivo} onLogin={onLogin} onLogout={onLogout} />

      <nav className="barra">
        <input
          type="search"
          aria-label="Buscar película"
          placeholder="Buscar película..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
        <select aria-label="Filtrar por género" value={genero} onChange={(e) => setGenero(e.target.value)}>
          <option value="todos">Todos los géneros</option>
          <option value="accion">Acción</option>
          <option value="fantasia">Fantasía</option>
          <option value="suspenso">Suspenso</option>
          <option value="terror">Terror</option>
          <option value="comedia">Comedia</option>
          <option value="aventura">Aventura</option>
          <option value="animacion">Animación</option>
          <option value="cienciaficcion">Ciencia ficción</option>
          <option value="drama">Drama</option>
          <option value="musical">Musical</option>
          <option value="romance">Romance</option>
        </select>
        <Link to="/catalogo" className="boton-catalogo">
          <span aria-hidden="true"></span> Ver catálogo <span className="catalogo-flecha" aria-hidden="true">›</span>
        </Link>
        {usuarioActivo && (
          <Link to="/perfil" className="boton-rincon">
            <span aria-hidden="true">★</span> Mi rincón cinéfilo <span aria-hidden="true">›</span>
          </Link>
        )}
        {rolActivo === "admin" && (
          <Link to="/admin" className="boton-rincon">
            <span aria-hidden="true">⚙</span> Administración <span aria-hidden="true">›</span>
          </Link>
        )}
      </nav>

      <main className="inicio-layout">
        {/* Columna izquierda */}
        <aside className="inicio-izquierda" aria-label="Descubrir cine">
          <section className="inicio-lateral inicio-aleatoria" aria-labelledby="tituloAleatoria">
            <h2 id="tituloAleatoria">¿Qué vemos?</h2>
            <div className="dado-cine" aria-hidden="true">
              <i></i><i></i><i></i><i></i><i></i>
            </div>
            <p>¿No sabes qué ver hoy?</p>

            <details className="filtros-aleatoria">
              <summary>
                <span aria-hidden="true">⚙</span> Filtros opcionales <span className="filtro-chevron" aria-hidden="true">▾</span>
              </summary>
              <div className="filtros-aleatoria-panel">
                <label htmlFor="generoAleatoria">Género de la película</label>
                <select
                  id="generoAleatoria"
                  value={generoAleatoria}
                  onChange={(e) => setGeneroAleatoria(e.target.value)}
                >
                  <option value="todos">Todos los géneros</option>
                  <option value="accion">Acción</option>
                  <option value="animacion">Animación</option>
                  <option value="aventura">Aventura</option>
                  <option value="cienciaficcion">Ciencia ficción</option>
                  <option value="comedia">Comedia</option>
                  <option value="drama">Drama</option>
                  <option value="fantasia">Fantasía</option>
                  <option value="musical">Musical</option>
                  <option value="romance">Romance</option>
                  <option value="suspenso">Suspenso</option>
                  <option value="terror">Terror</option>
                </select>
              </div>
            </details>

            <button type="button" onClick={abrirAleatoria} className="boton-aleatoria">
              Película aleatoria
            </button>
            <p className="inicio-ayuda">¡Sorpréndeme!</p>
          </section>

          <section className="inicio-lateral inicio-curiosidades" aria-labelledby="tituloCuriosidades">
            <h2 id="tituloCuriosidades">¿Sabías que...?</h2>
            <div aria-live="polite" className="curiosidad-contenido">
              {peliCuriosidad && (
                <Link to={`/pelicula/${peliCuriosidad.id}`} className="curiosidad-ficha">
                  {peliCuriosidad.poster && (
                    <img
                      src={peliCuriosidad.poster}
                      alt={`Portada de ${peliCuriosidad.titulo}`}
                      loading="lazy"
                    />
                  )}
                  <span>
                    {peliCuriosidad.titulo} ({peliCuriosidad.anio})
                  </span>
                </Link>
              )}
              <p>{curiosidadActual.texto}</p>
            </div>
            <button
              type="button"
              className="boton-lateral"
              onClick={() => setIndiceCuriosidad((i) => (i + 1) % CURIOSIDADES.length)}
            >
              Otra curiosidad <span aria-hidden="true">↻</span>
            </button>
          </section>

          <section className="inicio-lateral inicio-numeros" aria-labelledby="tituloNumeros">
            <h2 id="tituloNumeros">Cine en números</h2>
            <dl className="lista-estadisticas">
              <div>
                <dt><span className="estadistica-icono" aria-hidden="true">🎬</span>Películas disponibles</dt>
                <dd>{estadisticas.totalPeliculas}</dd>
              </div>
              <div>
                <dt><span className="estadistica-icono" aria-hidden="true">👥</span>Usuarios registrados</dt>
                <dd>{estadisticas.totalUsuarios}</dd>
              </div>
              <div>
                <dt><span className="estadistica-icono" aria-hidden="true">💬</span>Reseñas publicadas</dt>
                <dd>{estadisticas.totalResenas}</dd>
              </div>
              <div>
                <dt><span className="estadistica-icono" aria-hidden="true">♥</span>Favoritos guardados</dt>
                <dd>{estadisticas.totalFavoritos}</dd>
              </div>
            </dl>
            <p className="inicio-ayuda">¡Nuestra comunidad sigue creciendo!</p>
          </section>
        </aside>

        {/* Columna central */}
        <section className="inicio-centro" aria-label="Películas">
          {cargando && <Cargando mensaje="Cargando películas..." />}
          {error && <MensajeError mensaje={error} onReintentar={cargar} />}

          {!cargando && !error && (
            <>
              <CarruselPeliculas
                titulo="PELÍCULAS POPULARES"
                subtitulo="Ordenadas por cantidad de reseñas."
                idTitulo="tituloPopulares"
                peliculas={populares}
              />
              <CarruselPeliculas
                titulo="MEJOR VALORADAS"
                subtitulo="Según el promedio de estrellas de la comunidad."
                idTitulo="tituloPositivas"
                peliculas={mejorValoradas}
                mensajeVacio="Aún no hay películas con promedio de 3.5 estrellas o más."
              />
              <CarruselPeliculas
                titulo="RECOMENDADAS PARA TI"
                subtitulo="Explora nuevas películas; tus favoritos y calificaciones ayudarán a personalizar esta sección"
                idTitulo="tituloRecomendadas"
                peliculas={recomendadas}
              />
            </>
          )}
        </section>

        {/* Columna derecha: Reseñas populares */}
        <aside className="inicio-lateral inicio-resenas" aria-labelledby="tituloResenasPopulares">
          <h2 id="tituloResenasPopulares">Reseñas populares</h2>
          <p className="inicio-ayuda">
            {resenasDisponibles.length > 0
              ? "Destacadas según sus estrellas."
              : "Las opiniones más destacadas de la comunidad"}
          </p>

          <div className="inicio-lista-resenas">
            {resenasDisponibles.length === 0 ? (
              <p className="inicio-vacio">
                Aún no hay reseñas disponibles. ¡Explora una película y comparte tu opinión!
              </p>
            ) : (
              resenasDisponibles.slice(0, limiteResenas).map((r) => {
                const n = Math.max(0, Math.min(5, Math.round(Number(r.estrellas || 0))));
                const texto = r.texto.trim();
                return (
                  <article key={r._id} className="inicio-resena">
                    <Link to={`/pelicula/${r.peliculaId}`}>{r.peliculaTitulo}</Link>
                    <span className="inicio-estrellas">
                      <span>{"★".repeat(n)}</span>
                      <span className="apagadas">{"☆".repeat(5 - n)}</span>
                    </span>
                    <p>{texto.length > 150 ? `${texto.slice(0, 147)}…` : texto}</p>
                    <small>
                      Por{" "}
                      {r.autor ? (
                      <Link to={`/perfil/${encodeURIComponent(r.autor)}`}>
                        {r.autor}
                      </Link>
                      ) : (
                          "Usuario"
                          )
                      }
                    </small>
                  </article>
                );
              })
            )}
          </div>

          {resenasDisponibles.length > limiteResenas && (
            <button
              type="button"
              className="boton-cargar-resenas"
              onClick={() => setLimiteResenas((prev) => prev + 7)}
            >
              Cargar más ↓
            </button>
          )}
        </aside>
      </main>

      <footer>
        <Link to="/about">Más información sobre la página</Link>
        <p>Películas épicas 2026</p>
      </footer>
    </div>
  );
}