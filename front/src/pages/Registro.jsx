import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registrarUsuario, iniciarSesion } from "../api/client";

function obtenerDiasEnMes(mesStr, anioStr) {
  const mes = Number(mesStr);
  if (!mes || mes < 1 || mes > 12) return 31;
  const anio = /^\d{4}$/.test(anioStr) ? Number(anioStr) : 2000;
  return new Date(anio, mes, 0).getDate();
}

function validarFechaNacimiento(fechaNacStr) {
  if (!fechaNacStr) {
    return { valida: false, mensaje: "Debes ingresar tu fecha de nacimiento." };
  }

  const nac = new Date(fechaNacStr + "T00:00:00");
  if (isNaN(nac.getTime()) || nac.toISOString().slice(0, 10) !== fechaNacStr) {
    return { valida: false, mensaje: "La fecha ingresada no es válida." };
  }

  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

  if (nac > hoy) {
    return { valida: false, mensaje: "Fecha de nacimiento inválida." };
  }

  let edad = hoy.getFullYear() - nac.getFullYear();
  const mes = hoy.getMonth() - nac.getMonth();
  if (mes < 0 || (mes === 0 && hoy.getDate() < nac.getDate())) {
    edad--;
  }

  if (edad < 5 || edad > 100) {
    return { valida: false, mensaje: "La edad debe estar entre 5 y 100 años." };
  }

  return { valida: true, edad };
}

export default function Registro({ onLogin }) {
  const [usuario, setUsuario] = useState("");
  const [correo, setCorreo] = useState("");
  const [clave, setClave] = useState("");
  const [dia, setDia] = useState("");
  const [mes, setMes] = useState("");
  const [anio, setAnio] = useState("");
  const [mensaje, setMensaje] = useState({ texto: "", exito: false });
  const [enviando, setEnviando] = useState(false);
  const navigate = useNavigate();

  const manejarCambioDia = (e) => {
    const soloDigitos = e.target.value.replace(/\D/g, "").slice(0, 2);
    if (soloDigitos === "") {
      setDia("");
      return;
    }
    if (soloDigitos === "00") return;

    const num = Number(soloDigitos);
    const maxDias = obtenerDiasEnMes(mes, anio);
    if (num > maxDias) return;

    setDia(soloDigitos);
  };

  const manejarCambioMes = (e) => {
    const soloDigitos = e.target.value.replace(/\D/g, "").slice(0, 2);
    if (soloDigitos === "") {
      setMes("");
      return;
    }
    if (soloDigitos === "00") return;

    const num = Number(soloDigitos);
    if (num > 12) return;

    setMes(soloDigitos);

    const maxDias = obtenerDiasEnMes(soloDigitos, anio);
    if (dia && Number(dia) > maxDias) {
      setDia(String(maxDias));
    }
  };

  const manejarCambioAnio = (e) => {
    const soloDigitos = e.target.value.replace(/\D/g, "").slice(0, 4);
    setAnio(soloDigitos);

    const maxDias = obtenerDiasEnMes(mes, soloDigitos);
    if (dia && Number(dia) > maxDias) {
      setDia(String(maxDias));
    }
  };

  const manejarSubmit = async (e) => {
    e.preventDefault();
    const u = usuario.trim();
    const c = correo.trim();

    if (!u || !c || !clave || !dia || !mes || !anio) {
      setMensaje({ texto: "Completa todos los campos.", exito: false });
      return;
    }
    if (u.length < 6 || u.length > 20) {
      setMensaje({ texto: "El usuario debe tener entre 6 y 20 caracteres.", exito: false });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c)) {
      setMensaje({ texto: "El formato del correo no es válido.", exito: false });
      return;
    }
    if (clave.length < 6 || clave.length > 20) {
      setMensaje({ texto: "La contraseña debe tener entre 6 y 20 caracteres.", exito: false });
      return;
    }

    const diaNum = Number(dia);
    const mesNum = Number(mes);
    const maxDias = obtenerDiasEnMes(mes, anio);

    if (mesNum < 1 || mesNum > 12) {
      setMensaje({ texto: "El mes debe estar entre 1 y 12.", exito: false });
      return;
    }
    if (diaNum < 1 || diaNum > maxDias) {
      setMensaje({ texto: `El día debe estar entre 1 y ${maxDias} para ese mes.`, exito: false });
      return;
    }
    if (!/^\d{4}$/.test(anio)) {
      setMensaje({ texto: "El año debe tener 4 dígitos.", exito: false });
      return;
    }

    const diaFormateado = String(diaNum).padStart(2, "0");
    const mesFormateado = String(mesNum).padStart(2, "0");
    const fechaNac = `${anio}-${mesFormateado}-${diaFormateado}`;

    const validacionFecha = validarFechaNacimiento(fechaNac);
    if (!validacionFecha.valida) {
      setMensaje({ texto: validacionFecha.mensaje, exito: false });
      return;
    }

    try {
      setEnviando(true);
      const creado = await registrarUsuario({
        usuario: u,
        correo: c,
        clave,
        fechaNacimiento: fechaNac
      });
      await iniciarSesion({ usuario: creado.usuario, clave });
      localStorage.setItem("userBirthdate", fechaNac);
      setMensaje({ texto: "¡Cuenta creada! Redirigiendo...", exito: true });
      if (onLogin) onLogin(creado.usuario);
      setTimeout(() => navigate("/"), 1000);
    } catch (err) {
      setMensaje({ texto: err.message, exito: false });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="pagina-interna" style={{ paddingTop: "60px" }}>
      <Link to="/" className="volver-inicio-superior">
        <span aria-hidden="true">←</span> Inicio
      </Link>

      <header className="cabecera">
        <h1>CREAR CUENTA</h1>
        <p>Regístrate para guardar favoritos y publicar tus propias reseñas</p>
      </header>

      <main className="contenido" style={{ maxWidth: "460px" }}>
        <form onSubmit={manejarSubmit} className="resena" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <label>
            Usuario (6 a 20 caracteres, sin espacios):
            <input
              type="text"
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              placeholder="ej. cinefilo_777"
              required
              style={{ width: "100%", marginTop: "4px" }}
            />
          </label>

          <label>
            Correo electrónico:
            <input
              type="email"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              placeholder="tu@correo.com"
              required
              style={{ width: "100%", marginTop: "4px" }}
            />
          </label>

          <label>
            Contraseña (6 a 20 caracteres):
            <input
              type="password"
              value={clave}
              onChange={(e) => setClave(e.target.value)}
              placeholder="••••••"
              required
              style={{ width: "100%", marginTop: "4px" }}
            />
          </label>

          <div>
            <label htmlFor="reg-dia">Fecha de nacimiento:</label>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr 1.5fr",
                gap: "8px",
                marginTop: "4px"
              }}
            >
              <input
                id="reg-dia"
                type="text"
                inputMode="numeric"
                aria-label="Día de nacimiento"
                placeholder="Día (DD)"
                maxLength={2}
                value={dia}
                onChange={manejarCambioDia}
                required
                style={{ width: "100%", textAlign: "center" }}
              />

              <input
                id="reg-mes"
                type="text"
                inputMode="numeric"
                aria-label="Mes de nacimiento"
                placeholder="Mes (MM)"
                maxLength={2}
                value={mes}
                onChange={manejarCambioMes}
                required
                style={{ width: "100%", textAlign: "center" }}
              />

              <input
                id="reg-anio"
                type="text"
                inputMode="numeric"
                aria-label="Año de nacimiento"
                placeholder="Año (AAAA)"
                maxLength={4}
                value={anio}
                onChange={manejarCambioAnio}
                required
                style={{ width: "100%", textAlign: "center" }}
              />
            </div>
          </div>

          {mensaje.texto && (
            <p style={{ color: mensaje.exito ? "#4ade80" : "#f87171", margin: 0 }}>
              {mensaje.texto}
            </p>
          )}

          <button type="submit" disabled={enviando}>
            {enviando ? "Creando cuenta..." : "Crear cuenta"}
          </button>
        </form>
      </main>
    </div>
  );
}