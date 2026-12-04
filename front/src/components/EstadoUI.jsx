export function Cargando({ mensaje = "Cargando..." }) {
  return (
    <div className="estado-ui" role="status" aria-live="polite">
      <p>{mensaje}</p>
    </div>
  );
}

export function MensajeError({ mensaje = "Ocurrió un error al cargar los datos.", onReintentar }) {
  return (
    <div className="estado-ui estado-error" role="alert">
      <p>{mensaje}</p>
      {onReintentar && (
        <button type="button" onClick={onReintentar}>
          Reintentar
        </button>
      )}
    </div>
  );
}

export function EstadoVacio({ mensaje = "No hay elementos para mostrar." }) {
  return (
    <div className="estado-ui">
      <p>{mensaje}</p>
    </div>
  );
}