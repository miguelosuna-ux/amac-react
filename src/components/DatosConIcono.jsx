import Icono from './Icono'

// Lista de datos con ícono. datos = [[icono, etiqueta, valor], ...]
// Si la etiqueta es null, solo se muestra el valor.
export default function DatosConIcono({ datos }) {
  return (
    <ul className="datos">
      {datos.map(([icono, etiqueta, valor]) => (
        <li key={icono + (etiqueta ?? valor)}>
          <Icono nombre={icono} />
          <span>
            {etiqueta && <strong>{etiqueta}: </strong>}
            {valor}
          </span>
        </li>
      ))}
    </ul>
  )
}
