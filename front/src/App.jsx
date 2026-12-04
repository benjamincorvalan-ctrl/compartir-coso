import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Catalogo from "./pages/Catalogo";
import PeliculaDetalle from "./pages/PeliculaDetalle";
import About from "./pages/About";
import Registro from "./pages/Registro";
import Perfil from "./pages/Perfil";
import ListaDetalle from "./pages/ListaDetalle";
import Admin from "./pages/Admin";
import AdminUsuarios from "./pages/AdminUsuarios";
import AdminUsuarioDetalle from "./pages/AdminUsuarioDetalle";
import AdminResenas from "./pages/AdminResenas";
import AdminListas from "./pages/AdminListas";
import AdminPeliculas from "./pages/AdminPeliculas";
import { obtenerSesionActiva, cerrarSesionBackend } from "./api/client";

export default function App() {
  const [usuarioActivo, setUsuarioActivo] = useState(null);
  const [rolActivo, setRolActivo] = useState(null);
  const [comprobandoSesion, setComprobandoSesion] = useState(true);

  useEffect(() => {
  obtenerSesionActiva()
    .then((user) => {
      if (user?.usuario) {
        setUsuarioActivo(user.usuario);
        setRolActivo(user.rol || "usuario");
      }
    })
    .catch(() => {})
    .finally(() => setComprobandoSesion(false));
  }, []);

  const manejarLogin = (usuario) => {
    if (typeof usuario === "string") {
      setUsuarioActivo(usuario);
      setRolActivo("usuario");
    } else {
      setUsuarioActivo(usuario?.usuario || null);
      setRolActivo(usuario?.rol || "usuario");
    }
    setComprobandoSesion(false);
  };

  const manejarLogout = async () => {
    await cerrarSesionBackend();
    setUsuarioActivo(null);
    setRolActivo(null);
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <Home
              usuarioActivo={usuarioActivo}
              rolActivo={rolActivo}
              onLogin={manejarLogin}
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
          element={<Registro onLogin={manejarLogin} />}
        />
        <Route path="/perfil" element={<Perfil usuarioActivo={usuarioActivo} />} />
        <Route path="/perfil/:usuario" element={<Perfil usuarioActivo={usuarioActivo} />} />
        <Route path="/listas/:id" element={<ListaDetalle usuarioActivo={usuarioActivo} />} />
        <Route path="/admin" element={<Admin rolActivo={rolActivo} comprobandoSesion={comprobandoSesion}/>} />
        <Route path="/admin/usuarios" element={<AdminUsuarios rolActivo={rolActivo} comprobandoSesion={comprobandoSesion}/>} />
        <Route path="/admin/usuarios/:id" element={<AdminUsuarioDetalle rolActivo={rolActivo} comprobandoSesion={comprobandoSesion}/>} />
        <Route path="/admin/resenas" element={<AdminResenas rolActivo={rolActivo} comprobandoSesion={comprobandoSesion}/>} />
        <Route path="/admin/listas" element={<AdminListas rolActivo={rolActivo} comprobandoSesion={comprobandoSesion}/>} />
        <Route path="/admin/peliculas" element={<AdminPeliculas rolActivo={rolActivo} comprobandoSesion={comprobandoSesion}/>} />
      </Routes>
    </BrowserRouter>
  );
}