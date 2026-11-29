// Muestra un estatus con color + texto + punto (no depende solo del color).
const CLASES = {
  Enviada: 'enviada',
  'En revisión': 'revision',
  Aceptada: 'aceptada',
  Rechazada: 'rechazada',
  Cancelada: 'cancelada',
  activa: 'publicada',
  pausada: 'pausada',
  cerrada: 'cerrada',
}

const TEXTOS = { activa: 'Publicada', pausada: 'Pausada', cerrada: 'Cerrada' }

export default function EtiquetaEstatus({ estatus }) {
  return (
    <p className={`etiqueta-estatus etiqueta-estatus--${CLASES[estatus] ?? 'enviada'}`}>
      <span className="solo-lector">Estatus: </span>
      {TEXTOS[estatus] ?? estatus}
    </p>
  )
}
