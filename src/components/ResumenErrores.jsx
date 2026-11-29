// Lista de errores al inicio del formulario, con enlaces a cada campo.
export default function ResumenErrores({ errores }) {
  const lista = Object.entries(errores)
  if (lista.length === 0) return null
  return (
    <div className="aviso aviso--error resumen-errores" role="alert">
      <img className="icono" src="/img/iconos/alerta.svg" alt="" width="24" height="24" />
      <div>
        <p className="aviso__titulo">
          <strong>Revisa {lista.length === 1 ? 'este campo' : `estos ${lista.length} campos`}:</strong>
        </p>
        <ul>
          {lista.map(([campo, mensaje]) => (
            <li key={campo}><a href={`#${campo}`}>{mensaje}</a></li>
          ))}
        </ul>
      </div>
    </div>
  )
}
