import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

function contrasteGuardado() {
  try {
    return localStorage.getItem('amac-contraste') === '1'
  } catch {
    return false
  }
}

export default function Pie() {
  // Modo alto contraste: estado de React + clase en <html>, recordado en el navegador
  const [altoContraste, setAltoContraste] = useState(contrasteGuardado)

  useEffect(() => {
    document.documentElement.classList.toggle('alto-contraste', altoContraste)
    try {
      localStorage.setItem('amac-contraste', altoContraste ? '1' : '0')
    } catch {
      /* sin almacenamiento: no pasa nada */
    }
  }, [altoContraste])

  return (
    <footer className="pie">
      <div className="contenedor">
        <div className="pie__columnas">
          <section aria-labelledby="pie-amac">
            <h2 className="pie__titulo" id="pie-amac">AMAC Empleo</h2>
            <p>Bolsa de trabajo para personas adultas mayores en Nuevo León.</p>
          </section>
          <nav aria-labelledby="pie-enlaces">
            <h2 className="pie__titulo" id="pie-enlaces">Enlaces</h2>
            <ul className="pie__lista">
              <li><Link to="/">Ver vacantes</Link></li>
              <li><Link to="/registro">Crear mi cuenta</Link></li>
              <li><Link to="/registro-empresa">Registrar mi empresa</Link></li>
            </ul>
          </nav>
          <section aria-labelledby="pie-ayuda">
            <h2 className="pie__titulo" id="pie-ayuda">¿Necesitas ayuda?</h2>
            <ul className="pie__lista">
              <li><a href="tel:+528112345678">Llama al 81&nbsp;1234&nbsp;5678</a></li>
              <li>Lunes a viernes, de 9:00 a 17:00</li>
              <li>
                <button
                  type="button"
                  className="boton-contraste"
                  aria-pressed={altoContraste}
                  onClick={() => setAltoContraste(!altoContraste)}
                >
                  Alto contraste
                </button>
              </li>
            </ul>
          </section>
        </div>
        <p className="pie__legal">© 2026 AMAC · Proyecto escolar OT2026-WEB</p>
      </div>
    </footer>
  )
}
