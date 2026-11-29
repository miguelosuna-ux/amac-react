import { Link } from 'react-router-dom'
import { dinero } from '../lib/formato'
import DatosConIcono from './DatosConIcono'

// Recibe una vacante (con su empresa) por props y la muestra como tarjeta.
export default function TarjetaVacante({ vacante }) {
  return (
    <article className="tarjeta tarjeta-vacante">
      <span className="categoria">{vacante.categoria}</span>
      <h3 className="tarjeta-vacante__titulo">{vacante.titulo}</h3>
      <p className="tarjeta-vacante__empresa">{vacante.empresa?.nombre}</p>
      <DatosConIcono
        datos={[
          ['ubicacion', 'Ubicación', vacante.ubicacion],
          ['reloj', 'Horario', vacante.horario],
          ['dinero', 'Sueldo', `${dinero(vacante.sueldo)} al mes`],
        ]}
      />
      <Link className="boton boton--secundario" to={`/vacantes/${vacante.id}`}>
        Ver vacante<span className="solo-lector">: {vacante.titulo}</span>
      </Link>
    </article>
  )
}
