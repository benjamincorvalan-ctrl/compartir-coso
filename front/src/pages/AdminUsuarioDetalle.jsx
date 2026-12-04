import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import {
  obtenerUsuarioAdmin,
  actualizarUsuarioAdmin,
  eliminarUsuarioAdmin
} from "../api/client";

export default function AdminUsuarioDetalle({
  rolActivo,
  comprobandoSesion
}) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [eliminando, setEliminando] = useState(false);

  const [formulario, setFormulario] = useState({
    usuario: "",
    correo: "",
    fechaNacimiento: "",
    descripcion: ""
  });

  useEffect(() => {
    if (comprobandoSesion || rolActivo !== "admin") return;

    obtenerUsuarioAdmin(id)
      .then((respuesta) => {
        setDatos(respuesta);

        setFormulario({
          usuario: respuesta.usuario.usuario || "",
          correo: respuesta.usuario.correo || "",
          fechaNacimiento: respuesta.usuario.fechaNacimiento
            ? new Date(respuesta.usuario.fechaNacimiento)
                .toISOString()
                .slice(0, 10)
            : "",
          descripcion: respuesta.usuario.descripcion || ""
        });
      })
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  }, [id, rolActivo, comprobandoSesion]);

  const manejarCambio = (e) => {
    const { name, value } = e.target;

    setFormulario((anterior) => ({
      ...anterior,
      [name]: value
    }));
  };

  const manejarActualizacion = async (e) => {
    e.preventDefault();
    setError("");
    setMensaje("");
    setGuardando(true);

    try {
      const respuesta = await actualizarUsuarioAdmin(id, formulario);

      setDatos((anterior) => ({
        ...anterior,
        usuario: {
          ...anterior.usuario,
          ...respuesta.usuario
        }
      }));

      setMensaje(respuesta.mensaje || "Usuario actualizado correctamente.");
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  };

  const manejarEliminacion = async () => {
    const confirmado = window.confirm(
      "¿Estás seguro de eliminar esta cuenta? También se eliminarán sus reseñas, listas y sesiones. Esta acción no se puede deshacer."
    );

    if (!confirmado) return;

    setError("");
    setMensaje("");
    setEliminando(true);

    try {
      await eliminarUsuarioAdmin(id);
      window.alert("La cuenta se ha eliminado correctamente.");
      navigate("/admin/usuarios", { replace: true });
    } catch (err) {
      setError(err.message);
      setEliminando(false);
    }
  };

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

  if (cargando) {
    return (
      <main className="sobre-cinebit">
        <p>Cargando perfil del usuario...</p>
      </main>
    );
  }

  if (error && !datos) {
    return (
      <main className="sobre-cinebit">
        <p role="alert">{error || "No se encontró el usuario."}</p>
        <Link to="/admin/usuarios" className="sobre-volver">
          ← Volver a usuarios
        </Link>
      </main>
    );
  }

  if (!datos) return null;

  const { usuario, resenas, listas } = datos;

  return (
    <main className="sobre-cinebit">
      <section className="sobre-presentacion">
        <h1>PERFIL DE USUARIO</h1>
        <p className="sobre-eslogan">
          Información completa de la cuenta.
        </p>

        <h2>{usuario.usuario}</h2>
        <p>Correo: {usuario.correo}</p>
        <p>Rol: {usuario.rol}</p>
        <p>
          Fecha de nacimiento:{" "}
          {usuario.fechaNacimiento
            ? new Date(usuario.fechaNacimiento).toLocaleDateString("es-CL")
            : "No disponible"}
        </p>
        <p>Descripción: {usuario.descripcion || "Sin descripción."}</p>
      </section>

      <section className="sobre-funciones">
        <h2>GESTIONAR CUENTA</h2>

        <form className="funcion-tarjeta" onSubmit={manejarActualizacion}>
          <label htmlFor="admin-usuario">Nombre de usuario</label>
          <input
            id="admin-usuario"
            type="text"
            name="usuario"
            value={formulario.usuario}
            onChange={manejarCambio}
            minLength={6}
            maxLength={20}
            required
          />

          <label htmlFor="admin-correo">Correo electrónico</label>
          <input
            id="admin-correo"
            type="email"
            name="correo"
            value={formulario.correo}
            onChange={manejarCambio}
            required
          />

          <label htmlFor="admin-fecha">Fecha de nacimiento</label>
          <input
            id="admin-fecha"
            type="date"
            name="fechaNacimiento"
            value={formulario.fechaNacimiento}
            onChange={manejarCambio}
          />

          <label htmlFor="admin-descripcion">Descripción</label>
          <textarea
            id="admin-descripcion"
            name="descripcion"
            value={formulario.descripcion}
            onChange={manejarCambio}
            maxLength={150}
            rows={4}
          />

          <button type="submit" disabled={guardando || eliminando}>
            {guardando ? "Guardando..." : "Guardar cambios"}
          </button>
        </form>

        {mensaje && <p role="status">{mensaje}</p>}
        {error && <p role="alert">{error}</p>}

        <button
          type="button"
          onClick={manejarEliminacion}
          disabled={guardando || eliminando}
        >
          {eliminando ? "Eliminando..." : "Eliminar cuenta"}
        </button>
      </section>

      <section className="sobre-funciones">
        <h2>ESTADÍSTICAS</h2>
        <div className="funciones-grid">
          <article className="funcion-tarjeta">
            <h3>Favoritos</h3>
            <p>{usuario.totalFavoritos}</p>
          </article>

          <article className="funcion-tarjeta">
            <h3>Reseñas</h3>
            <p>{resenas.length}</p>
          </article>

          <article className="funcion-tarjeta">
            <h3>Listas</h3>
            <p>{listas.length}</p>
          </article>
        </div>
      </section>

      <section className="sobre-funciones">
        <h2>PELÍCULAS FAVORITAS</h2>

        {usuario.favoritos?.length ? (
              <div className="funciones-grid">
                {usuario.favoritos.map((pelicula) => (
                  <article className="funcion-tarjeta" key={pelicula.id}>
                    <h3>{pelicula.titulo}</h3>
                  </article>
                ))}
              </div>
            ) : (
              <p>Este usuario no tiene películas favoritas.</p>
            )}
      </section>

      <section className="sobre-funciones">
        <h2>RESEÑAS PUBLICADAS</h2>

        {resenas.length ? (
          <div className="funciones-grid">
            {resenas.map((resena) => (
              <article className="funcion-tarjeta" key={resena._id}>
                <h3>
                  {resena.pelicula?.titulo || resena.peliculaId}
                </h3>
                <p>Puntuación: {resena.puntuacion}/5</p>
                <p>{resena.texto}</p>
                <p>
                  Publicada:{" "}
                  {new Date(resena.createdAt).toLocaleDateString("es-CL")}
                </p>
              </article>
            ))}
          </div>
        ) : (
          <p>Este usuario todavía no ha publicado reseñas.</p>
        )}
      </section>

      <section className="sobre-funciones">
        <h2>LISTAS CREADAS</h2>

        {listas.length ? (
          <div className="funciones-grid">
            {listas.map((lista) => (
              <article className="funcion-tarjeta" key={lista._id}>
                <h3>{lista.nombre}</h3>
                <p>{lista.descripcion || "Sin descripción."}</p>
                <p>Películas: {lista.peliculas.length}</p>
                <p>{lista.publica ? "Pública" : "Privada"}</p>
              </article>
            ))}
          </div>
        ) : (
          <p>Este usuario todavía no ha creado listas.</p>
        )}
      </section>

      <Link to="/admin/usuarios" className="sobre-volver">
        ← Volver a usuarios
      </Link>
    </main>
  );
}