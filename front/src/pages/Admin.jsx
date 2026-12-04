
import { Link, Navigate } from "react-router-dom";

export default function Admin({ rolActivo, comprobandoSesion }) {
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
        <h1>PANEL DE ADMINISTRACIÓN</h1>
        <p className="sobre-eslogan">
          Centro de gestión y supervisión de CineBit.
        </p>
        <p>
          Desde aquí podrás administrar las cuentas de usuario, moderar
          reseñas, supervisar listas y gestionar el catálogo de películas.
        </p>
      </section>

      <section className="sobre-funciones">
        <h2>GESTIÓN DE CINEBIT</h2>

        <div className="funciones-grid">
          <Link to="/admin/usuarios" className="funcion-tarjeta">
              <span className="funcion-icono" aria-hidden="true">👥</span>
              <h3>Usuarios</h3>
              <p>Consultar perfiles, editar información y administrar cuentas.</p>
            </Link>

          <Link to="/admin/resenas" className="funcion-tarjeta">
              <span className="funcion-icono" aria-hidden="true">💬</span>
              <h3>Reseñas</h3>
              <p>Consultar y moderar las reseñas publicadas en CineBit.</p>
          </Link>

          <Link to="/admin/listas" className="funcion-tarjeta">
              <span className="funcion-icono" aria-hidden="true">📋</span>
              <h3>Listas</h3>
              <p>Supervisar las listas creadas por los usuarios.</p>
          </Link>

          <Link to="/admin/peliculas" className="funcion-tarjeta">
              <span className="funcion-icono" aria-hidden="true">🎬</span>
              <h3>Películas</h3>
              <p>Administrar las películas disponibles en el catálogo.</p>
          </Link>
        </div>
      </section>

      <Link to="/" className="sobre-volver">
        ← Volver al inicio
      </Link>
    </main>
  );
}
