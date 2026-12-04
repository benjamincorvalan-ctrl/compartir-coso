import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { iniciarSesion } from "../api/client";

export default function Header({ usuarioActivo, onLogin, onLogout }) {
  const detailsRef = useRef(null);
  const navigate = useNavigate();
  const [nombreInput, setNombreInput] = useState("");
  const [claveInput, setClaveInput] = useState("");
  const [errorLogin, setErrorLogin] = useState("");
  const [validando, setValidando] = useState(false);

  const manejarLogin = async (e) => {
    e.preventDefault();
    const nombre = nombreInput.trim();
    if (!nombre || !claveInput) {
      setErrorLogin("Completa usuario y contraseña.");
      return;
    }
    try {
      setValidando(true);
      setErrorLogin("");
      const { usuario } = await iniciarSesion({ usuario: nombre, clave: claveInput });
      onLogin(usuario);
      setNombreInput("");
      setClaveInput("");
      if (detailsRef.current) detailsRef.current.open = false;
    } catch (err) {
      setErrorLogin(err.message);
    } finally {
      setValidando(false);
    }
  };

  return (
    <header className="cabecera con-sesion">
      <details className="sesion-caja" ref={detailsRef}>
        <summary>
          {usuarioActivo ? `${usuarioActivo} ▾` : "Iniciar sesión ▾"}
        </summary>

        <div className="sesion-panel">
          {usuarioActivo ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px" }}>
              <h3>Hola, {usuarioActivo}</h3>
              <button
                type="button"
                onClick={() => {
                  if (detailsRef.current) detailsRef.current.open = false;
                  navigate("/perfil");
                }}
              >
                Ver perfil
              </button>
              <button
                type="button"
                onClick={() => {
                  onLogout();
                  if (detailsRef.current) detailsRef.current.open = false;
                }}
              >
                Cerrar sesión
              </button>
            </div>
          ) : (
            <>
              <h3>Inicia sesión</h3>
              <form onSubmit={manejarLogin}>
                <input
                  type="text"
                  placeholder="Nombre de usuario"
                  aria-label="Nombre de usuario"
                  value={nombreInput}
                  onChange={(e) => setNombreInput(e.target.value)}
                />
                <input
                  type="password"
                  placeholder="Contraseña"
                  aria-label="Contraseña"
                  value={claveInput}
                  onChange={(e) => setClaveInput(e.target.value)}
                />
                {errorLogin && <p id="mensaje">{errorLogin}</p>}
                <button type="submit" disabled={validando}>
                  {validando ? "Entrando..." : "Entrar"}
                </button>
              </form>
              <p style={{ margin: "12px 0" }}>
                <Link to="/registro">¿No tienes cuenta?</Link>
              </p>
            </>
          )}
        </div>
      </details>

      <Link to="/" style={{ textDecoration: "none" }}>
        <h1>
          <img
            src="/imagenes/logo.png"
            alt="Logo de CineBit"
            className="logo"
          />
          PELICULAS EPICAS 777
        </h1>
      </Link>
      <p>Donde la magia del cine es mágica</p>
    </header>
  );
}