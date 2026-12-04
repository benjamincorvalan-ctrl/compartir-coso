import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Catalogo from "./pages/Catalogo";
import PeliculaDetalle from "./pages/PeliculaDetalle";
import About from "./pages/About";
import Registro from "./pages/Registro";
import Perfil from "./pages/Perfil";
import { obtenerSesionActiva, cerrarSesionBackend } from "./api/client";

export default function App() {
  const [usuarioActivo, setUsuarioActivo] = useState(null);

  useEffect(() => {
    obtenerSesionActiva()
      .then((user) => {
        if (user?.usuario) setUsuarioActivo(user.usuario);
      })
      .catch(() => {});
  }, []);

  const manejarLogout = async () => {
    await cerrarSesionBackend();
    setUsuarioActivo(null);
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <Home
              usuarioActivo={usuarioActivo}
              onLogin={(nombre) => setUsuarioActivo(nombre)}
              onLogout={manejarLogout}
            />
          }
        />
        <Route path="/catalogo" element={<Catalogo />} />
        <Route
          path="/pelicula/:id"
          element={<PeliculaDetalle usuarioActivo={usuarioActivo} />}
        />
        <Route path="/about" element={<About />} />
        <Route
          path="/registro"
          element={<Registro onLogin={(nombre) => setUsuarioActivo(nombre)} />}
        />
        <Route path="/perfil" element={<Perfil usuarioActivo={usuarioActivo} />} />
        <Route path="/perfil/:usuario" element={<Perfil usuarioActivo={usuarioActivo} />} />
      </Routes>
    </BrowserRouter>
  );
}