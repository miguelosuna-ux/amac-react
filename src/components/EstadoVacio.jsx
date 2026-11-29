import Icono from './Icono'

export default function EstadoVacio({ icono = 'maletin', titulo, children }) {
  return (
    <div className="tarjeta estado-vacio">
      <Icono nombre={icono} grande />
      <p><strong>{titulo}</strong></p>
      {children}
    </div>
  )
}
