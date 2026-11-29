import Icono from './Icono'

const ICONOS = { exito: 'exito', error: 'alerta', info: 'info' }

// Mensaje destacado. Los de error se anuncian de inmediato (role="alert").
export default function Aviso({ tipo = 'info', titulo, children }) {
  return (
    <div className={`aviso aviso--${tipo}`} role={tipo === 'error' ? 'alert' : 'status'}>
      <Icono nombre={ICONOS[tipo]} />
      <div className="pila pila--compacta">
        {titulo && <p className="aviso__titulo"><strong>{titulo}</strong></p>}
        {children && <div>{children}</div>}
      </div>
    </div>
  )
}
