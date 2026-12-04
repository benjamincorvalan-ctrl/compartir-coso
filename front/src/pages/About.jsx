import { Link } from "react-router-dom";

export default function About() {
  return (
    <main className="sobre-cinebit">
      <section className="sobre-presentacion">
        <h1>SOBRE CINEBIT</h1>
        <p className="sobre-eslogan">
          Tu espacio para descubrir, valorar y compartir el cine.
        </p>
        <p>
          CineBit es una plataforma web dedicada a los amantes del cine, donde
          puedes explorar películas, compartir opiniones y descubrir nuevas
          historias a través de las reseñas de nuestra comunidad.
        </p>
      </section>

      <section className="sobre-funciones">
        <h2>¿QUÉ PUEDES HACER EN CINEBIT?</h2>
        <div className="funciones-grid">
          <article className="funcion-tarjeta">
            <span className="funcion-icono" aria-hidden="true">🎬</span>
            <h3>Explorar películas</h3>
            <p>Descubre diferentes películas y conoce sus historias, géneros y características.</p>
          </article>
          <article className="funcion-tarjeta">
            <span className="funcion-icono" aria-hidden="true">⭐</span>
            <h3>Valorar películas</h3>
            <p>Comparte tus puntuaciones y conoce las valoraciones de la comunidad.</p>
          </article>
          <article className="funcion-tarjeta">
            <span className="funcion-icono" aria-hidden="true">💬</span>
            <h3>Escribir reseñas</h3>
            <p>Expresa tus opiniones y descubre qué piensan otros usuarios.</p>
          </article>
          <article className="funcion-tarjeta">
            <span className="funcion-icono" aria-hidden="true">🍿</span>
            <h3>Ver tráilers</h3>
            <p>Disfruta de avances cinematográficos antes de elegir tu próxima película.</p>
          </article>
        </div>
      </section>

      <section className="sobre-equipo">
        <h2>¿QUIÉNES SOMOS?</h2>
        <p className="equipo-descripcion">
          Somos un equipo de <strong>estudiantes universitarios</strong> comprometidos
          por la tecnología, el desarrollo web y el mundo del cine.
        </p>
        <p className="equipo-descripcion">
          CineBit nació como un proyecto académico para aplicar nuestros conocimientos
          de programación y diseño web, creando un espacio donde cada opinión cuenta.
        </p>

        <h3>NUESTRO EQUIPO</h3>
        <div className="integrantes-grid">
          <div className="integrante">
            <h4>Millaray Quintrileo</h4>
            <img src="/imagenes/avatar-millaray.png" alt="Avatar de Millaray" className="avatar-equipo" />
            <p>Equipo de desarrollo</p>
          </div>
          <div className="integrante">
            <h4>Benjamín Corvalán</h4>
            <img src="/imagenes/avatar-benjamin.png" alt="Avatar de Benjamín" className="avatar-equipo" />
            <p>Equipo de desarrollo</p>
          </div>
          <div className="integrante">
            <h4>Constanza Aguayo</h4>
            <img src="/imagenes/avatar-constanza.png" alt="Avatar de Constanza" className="avatar-equipo" />
            <p>Equipo de desarrollo</p>
          </div>
        </div>
      </section>

      <Link to="/" className="sobre-volver">
        ← Volver al inicio
      </Link>
    </main>
  );
}