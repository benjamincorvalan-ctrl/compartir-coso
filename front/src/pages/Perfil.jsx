import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  obtenerPerfil,
  alternarFavorito,
  actualizarDescripcion,
  obtenerMisListas,
  obtenerListasUsuario,
  crearLista,
  quitarPeliculaLista,
  eliminarLista
} from "../api/client";
import { Cargando, MensajeError, EstadoVacio } from "../components/EstadoUI";

function formatearFechaIngreso(fechaStr) {
  if (!fechaStr) return "";
  const fecha = new Date(fechaStr);
  if (Number.isNaN(fecha.getTime())) return "";
  return fecha.toLocaleDateString("es-CL", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  });
}

export default function Perfil({ usuarioActivo }) {
  const { usuario: usuarioParam } = useParams();

  // Si hay un usuario en la URL, mostramos ese perfil.
  // Si no, mostramos el perfil de la sesión activa.
  const usuarioObjetivo = usuarioParam || usuarioActivo;

  // Determina si el perfil pertenece al usuario conectado.
  const esPropietario = Boolean(
    usuarioActivo &&
    usuarioObjetivo &&
    usuarioActivo.toLowerCase() === usuarioObjetivo.toLowerCase()
  );

  const [perfil, setPerfil] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  const [listas, setListas] = useState([]);
  const [cargandoListas, setCargandoListas] = useState(true);
  const [errorListas, setErrorListas] = useState(null);

  const [mostrarFormularioLista, setMostrarFormularioLista] = useState(false);
  const [nombreLista, setNombreLista] = useState("");
  const [descripcionLista, setDescripcionLista] = useState("");
  const [listaPublica, setListaPublica] = useState(false);
  const [creandoLista, setCreandoLista] = useState(false);

  // Estado para "Sobre mí"
  const [editandoBio, setEditandoBio] = useState(false);
  const [textoBio, setTextoBio] = useState("");
  const [guardandoBio, setGuardandoBio] = useState(false);

  const cargarPerfil = useCallback(async () => {
    if (!usuarioObjetivo) {
      setPerfil(null);
      setCargando(false);
      return;
    }

    try {
      setCargando(true);
      setError(null);

      const data = await obtenerPerfil(usuarioObjetivo);
      setPerfil(data);
      setTextoBio((data.descripcion || "").slice(0, 150));
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }, [usuarioObjetivo]);

  useEffect(() => {
    cargarPerfil();
  }, [cargarPerfil]);

  useEffect(() => {
  const cargarListas = async () => {
    if (!usuarioObjetivo) {
      setListas([]);
      setCargandoListas(false);
      return;
    }

    try {
      setCargandoListas(true);
      setErrorListas(null);

      const data = esPropietario
        ? await obtenerMisListas()
        : await obtenerListasUsuario(usuarioObjetivo);

      setListas(data);
    } catch (err) {
      setErrorListas(err.message);
    } finally {
      setCargandoListas(false);
    }
  };

  cargarListas();
}, [usuarioObjetivo, esPropietario]);

  const guardarBio = async (e) => {
    e.preventDefault();
    try {
      setGuardandoBio(true);
      const bioGuardada = await actualizarDescripcion(
        usuarioActivo,
        textoBio.slice(0, 150)
      );
      setPerfil((prev) => ({ ...prev, descripcion: bioGuardada }));
      setTextoBio(bioGuardada);
      setEditandoBio(false);
    } catch (err) {
      alert(err.message);
    } finally {
      setGuardandoBio(false);
    }
  };

  const quitarFavorito = async (peliculaId) => {
    await alternarFavorito(usuarioActivo, peliculaId);
    setPerfil((prev) => ({
      ...prev,
      favoritos: prev.favoritos.filter((p) => p.id !== peliculaId)
    }));
  };

  const manejarQuitarDeLista = async (listaId, peliculaId) => {
  if (!window.confirm("¿Quitar esta película de la lista?")) return;

  try {
    await quitarPeliculaLista(listaId, peliculaId);

    setListas((prev) =>
      prev.map((lista) =>
        lista._id === listaId
          ? {
              ...lista,
              peliculas: lista.peliculas.filter(
                (peli) => peli.id !== peliculaId
              )
            }
          : lista
      )
    );
  } catch (err) {
    alert(err.message);
  }
  };

  const manejarEliminarLista = async (listaId, nombreLista) => {
  if (!window.confirm(`¿Estás seguro de que quieres eliminar la lista "${nombreLista}"? Esta acción no se puede deshacer.`)) {
    return;
  }

  try {
    await eliminarLista(listaId);

    setListas((prev) =>
      prev.filter((lista) => lista._id !== listaId)
    );
  } catch (err) {
    alert(err.message);
  }
  };

  const manejarCrearLista = async (e) => {
  e.preventDefault();

    if (!nombreLista.trim()) {
      alert("Debes introducir un nombre para la lista.");
      return;
    }

    try {
      setCreandoLista(true);

      const nuevaLista = await crearLista({
        nombre: nombreLista.trim(),
        descripcion: descripcionLista.trim(),
        publica: listaPublica
      });

      setListas((prev) => [nuevaLista, ...prev]);

      setNombreLista("");
      setDescripcionLista("");
      setListaPublica(false);
      setMostrarFormularioLista(false);
    } catch (err) {
      alert(err.message);
    } finally {
      setCreandoLista(false);
    }
  };

  const fechaIngresoFormateada = formatearFechaIngreso(perfil?.fechaCreacion);
  const longitudActual = editandoBio
    ? textoBio.length
    : (perfil?.descripcion || "").length;

  return (
    <div className="pagina-interna">
      <Link className="volver-inicio-superior" to="/">
        <span aria-hidden="true">←</span> Inicio
      </Link>

      <header className="cabecera">
        <h1>Rincón Cinéfilo</h1>
      </header>

      <main className="contenedor-perfil">
        {!usuarioObjetivo ? (
          <div className="estado-ui">
            <p>
              No has iniciado sesión. Entra con tu cuenta desde el <Link to="/">Inicio</Link> o{" "}
              <Link to="/registro">crea una cuenta</Link>.
            </p>
          </div>
        ) : cargando ? (
          <Cargando mensaje="Cargando perfil cinéfilo..." />
        ) : error ? (
          <MensajeError mensaje={error} onReintentar={cargarPerfil} />
        ) : (
          <>
            <section
              className="perfil"
              style={{ border: "1px solid #d4af37" }}
            >
              <img
                className="avatar"
                src="https://static.vecteezy.com/system/resources/previews/009/734/564/non_2x/default-avatar-profile-icon-of-social-media-user-vector.jpg"
                alt={`Avatar de ${perfil.usuario}`}
              />
              <h3 className="perfil-nombre">{perfil.usuario}</h3>

              {fechaIngresoFormateada && (
                <p className="perfil-info">
                  Miembro desde <strong>{fechaIngresoFormateada}</strong>
                </p>
              )}

              {/* Caja única estilo presentación ("Sobre mí" + contador 0/150) */}
              <div
                style={{
                  width: "100%",
                  maxWidth: "520px",
                  marginTop: "18px",
                  padding: "12px 16px",
                  borderRadius: "10px",
                  border: editandoBio
                    ? "1px solid #d4af37"
                    : "1px solid rgba(212, 175, 55, 0.45)",
                  backgroundColor: "rgba(0, 0, 0, 0.28)",
                  textAlign: "left",
                  boxSizing: "border-box"
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "8px"
                  }}
                >
                  <span
                    style={{
                      color: "#e8b339",
                      fontSize: "0.85rem",
                      fontWeight: "600"
                    }}
                  >
                    Sobre mí
                  </span>
                  <span
                    style={{
                      color: "rgba(255, 255, 255, 0.65)",
                      fontSize: "0.82rem"
                    }}
                  >
                    {esPropietario && `${longitudActual} / 150`}
                  </span>
                </div>

                {esPropietario && editandoBio ? (
                  <form onSubmit={guardarBio}>
                    <textarea
                      rows="3"
                      maxLength={150}
                      autoFocus
                      placeholder="Cuéntanos tus géneros favoritos, directores o películas preferidas..."
                      value={textoBio}
                      onChange={(e) => setTextoBio(e.target.value.slice(0, 150))}
                      style={{
                        margin: "4px",
                        width: "100%",
                        padding: 0,
                        border: "none",
                        outline: "none",
                        backgroundColor: "transparent",
                        color: "#fff",
                        fontFamily: "inherit",
                        fontSize: "0.95rem",
                        lineHeight: "1.45",
                        resize: "none",
                        boxSizing: "border-box"
                      }}
                    />
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "flex-end",
                        gap: "8px",
                        marginTop: "10px",
                        paddingTop: "8px",
                        borderTop: "1px solid rgba(255, 255, 255, 0.1)"
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => setEditandoBio(false)}
                        style={{
                          padding: "4px 12px",
                          borderRadius: "6px",
                          border: "1px solid rgba(255, 255, 255, 0.25)",
                          background: "transparent",
                          color: "#ddd",
                          fontSize: "0.82rem",
                          cursor: "pointer"
                        }}
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        disabled={guardandoBio}
                        className="btn-revelar"
                        style={{
                          padding: "4px 14px",
                          fontSize: "0.82rem",
                          margin: "4px"
                        }}
                      >
                        {guardandoBio ? "Guardando..." : "Guardar"}
                      </button>
                    </div>
                  </form>
                ) : (
                  <div>
                    <p
                      style={{
                        margin: "4px",
                        minHeight: "42px",
                        color: perfil.descripcion ? "#fff" : "rgba(255, 255, 255, 0.55)",
                        fontStyle: perfil.descripcion ? "normal" : "italic",
                        fontSize: "0.95rem",
                        lineHeight: "1.45",
                        wordBreak: "break-word"
                      }}
                    >
                      {perfil.descripcion || "Aún no ha escrito una descripción sobre sí mismo."}
                    </p>

                    {esPropietario && (
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "flex-end",
                          marginTop: "8px"
                        }}
                      >
                        <button
                          type="button"
                          className="btn-revelar"
                          style={{
                            padding: "4px 12px",
                            fontSize: "0.8rem",
                            margin: "4px"
                          }}
                          onClick={() => {
                            setTextoBio((perfil.descripcion || "").slice(0, 150));
                            setEditandoBio(true);
                          }}
                        >
                          {perfil.descripcion ? "Editar" : "Añadir descripción"}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </section>

            <section className="seccion-perfil">
              <h2 className="titulo-seccion-perfil">
                {esPropietario ? "Lista de favoritos" : `Favoritos de ${perfil.usuario}`}
              </h2>

              {perfil.favoritos.length === 0 ? (
                <EstadoVacio
                  mensaje={
                    esPropietario
                      ? "Aún no tienes películas guardadas en favoritos."
                      : `${perfil.usuario} aún no ha guardado películas en favoritos.`
                  }
                />
              ) : (
                <div className="grid-favoritos">
                  {perfil.favoritos.map((peli) => (
                    <article key={peli.id} className="tarjeta-perfil-item">
                      <Link to={`/pelicula/${peli.id}`}>
                        <img src={peli.poster} alt={`Afiche de ${peli.titulo}`} />
                        <p style={{ padding: "8px", margin: "4px", fontWeight: "bold" }}>
                          {peli.titulo}
                        </p>
                      </Link>
                      {esPropietario && (
                        <button
                          type="button"
                          className="btn-quitar-favorito"
                          onClick={() => quitarFavorito(peli.id)}
                        >
                          Quitar de favoritos
                        </button>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </section>

            <section className="seccion-perfil">
              <h2 className="titulo-seccion-perfil">
                {esPropietario ? "Mis listas" : `Listas de ${perfil.usuario}`}
              </h2>
              {esPropietario && (
                <div style={{ marginBottom: "20px" }}>
                  <button
                    type="button"
                    className="btn-revelar"
                    onClick={() => setMostrarFormularioLista((prev) => !prev)}
                  >
                    {mostrarFormularioLista ? "Cancelar" : "Crear lista"}
                  </button>

                  {mostrarFormularioLista && (
                    <form onSubmit={manejarCrearLista}>
                      <input
                        type="text"
                        placeholder="Nombre de la lista"
                        maxLength={50}
                        required
                        value={nombreLista}
                        onChange={(e) => setNombreLista(e.target.value)}
                        style={{ margin: "4px" }}
                      />

                      <textarea
                        placeholder="Descripción (opcional)"
                        maxLength={200}
                        value={descripcionLista}
                        onChange={(e) => setDescripcionLista(e.target.value)}
                        style={{ margin: "4px" }}
                      />

                      <label style={{ display: "block", marginBottom: "8px" }}>
                        <input
                          type="checkbox"
                          checked={listaPublica}
                          onChange={(e) => setListaPublica(e.target.checked)}
                        />
                        Lista pública
                      </label>

                      <button
                        type="submit"
                        className="btn-revelar"
                        disabled={creandoLista}
                      >
                        {creandoLista ? "Creando..." : "Guardar lista"}
                      </button>
                    </form>
                  )}
                </div>
              )}
              {cargandoListas ? (
                <Cargando mensaje="Cargando listas..." />
              ) : errorListas ? (
                <MensajeError mensaje={errorListas} />
              ) : listas.length === 0 ? (
                <EstadoVacio
                  mensaje={
                    esPropietario
                      ? "Todavía no has creado ninguna lista."
                      : `${perfil.usuario} todavía no tiene listas públicas.`
                  }
                />
              ) : (
              <div className="lista-listas-perfil">
                {listas.map((lista) => (
              <article key={lista._id} className="tarjeta-lista-perfil">
                  <Link
                    to={`/listas/${lista._id}`}
                    state={{
                      desdePerfil: esPropietario
                        ? "/perfil"
                        : `/perfil/${encodeURIComponent(perfil.usuario)}`
                    }}
                    className="enlace-lista-perfil"
                  >
                    <h3>{lista.nombre}</h3>
                  </Link>
                  {esPropietario && (
                    <button
                      type="button"
                      className="btn-quitar-favorito"
                      onClick={() =>
                        manejarEliminarLista(lista._id, lista.nombre)
                      }
                      style={{ margin: "4px" }}
                    > 
                      Eliminar lista
                    </button>
                    )}
                  </article>
                ))}
              </div>
              )}
            </section>

            <section className="seccion-perfil">
              <h2 className="titulo-seccion-perfil">
                {esPropietario ? "Mis reseñas publicadas" : `Reseñas de ${perfil.usuario}`}
              </h2>

              {perfil.resenas.length === 0 ? (
                <EstadoVacio
                  mensaje={
                    esPropietario
                      ? "Todavía no has publicado reseñas."
                      : `${perfil.usuario} todavía no ha publicado reseñas.`
                  }
                />
              ) : (
                <div className="lista-resenas-perfil">
                  {perfil.resenas.map((r) => (
                    <article key={r._id} className="tarjeta-resena-perfil">
                      <div className="cabecera-resena-perfil">
                        <Link to={`/pelicula/${r.peliculaId}`} className="enlace-dorado">
                          {r.peliculaTitulo}
                        </Link>
                        <span className="resena-estrellas">{"★".repeat(r.estrellas)}</span>
                      </div>
                      <p className="texto-resena-perfil">{r.texto}</p>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}