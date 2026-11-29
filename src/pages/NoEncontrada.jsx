import { Link } from 'react-router-dom'
import useTitulo from '../hooks/useTitulo'

export default function NoEncontrada() {
  useTitulo('Página no encontrada')
  return (
    <div className="muy-angosto">
      <section className="tarjeta estado-vacio" aria-labelledby="titulo-404">
        <p className="error-404__codigo" aria-hidden="true">404</p>
        <h1 id="titulo-404">No encontramos esta página</h1>
        <p className="texto-secundario">Puede que el enlace esté mal escrito o que la página ya no exista.</p>
        <Link className="boton boton--primario boton--bloque" to="/">Ir a las vacantes</Link>
        <a className="boton boton--secundario boton--bloque" href="tel:+528112345678">Llamar a AMAC</a>
      </section>
    </div>
  )
}
