import { useEffect, useMemo, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { obtenerUsuariosAdmin } from "../api/client";

export default function AdminUsuarios({ rolActivo, comprobandoSesion }) {
  const [usuarios, setUsuarios] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (comprobandoSesion || rolActivo !== "admin") return;

    obtenerUsuariosAdmin()
      .then((datos) => setUsuarios(datos))
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  }, [rolActivo, comprobandoSesion]);

  const usuariosFiltrados = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();

    if (!termino) return usuarios;

    return usuarios.filter((usuario) =>
      usuario.usuario.toLowerCase().includes(termino) ||
      usuario.correo.toLowerCase().includes(termino)
    );
  }, [usuarios, busqueda]);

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
        <h1>GESTIÓN DE USUARIOS</h1>
        <p className="sobre-eslogan">
          Administración de las cuentas registradas en CineBit.
        </p>
        <p>
          Desde aquí puedes consultar los perfiles y acceder a su información
          detallada.
        </p>
      </section>

      <section className="sobre-funciones">
        <h2>USUARIOS REGISTRADOS</h2>

        <p>
          Total de cuentas: <strong>{usuarios.length}</strong>
        </p>

        <input
          className="busqueda-admin"
          type="search"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar por usuario o correo..."
          aria-label="Buscar usuarios"
        />

        {cargando && <p>Cargando usuarios...</p>}

        {error && <p role="alert">{error}</p>}

        {!cargando && !error && usuariosFiltrados.length === 0 && (
          <p>No se encontraron usuarios.</p>
        )}

        <div className="funciones-grid">
          {usuariosFiltrados.map((usuario) => (
            <article className="funcion-tarjeta" key={usuario._id}>
              <span className="funcion-icono" aria-hidden="true">
                👤
              </span>

              <h3>{usuario.usuario}</h3>

              <p>{usuario.correo}</p>

              <p>
                Rol: <strong>{usuario.rol}</strong>
              </p>

              <p>
                Favoritos: {usuario.totalFavoritos}
              </p>

              <Link
                to={`/admin/usuarios/${usuario._id}`}
                className="sobre-volver"
              >
                Ver perfil →
              </Link>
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