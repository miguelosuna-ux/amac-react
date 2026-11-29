import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Icono from './Icono'

const TEL_AMAC = '+528112345678'

// El menú cambia según quién está conectado (visitante, candidato o empresa).
const MENUS = {
  visitante: [
    ['/', 'Vacantes'],
    ['/login', 'Iniciar sesión'],
    ['/registro', 'Crear cuenta'],
    ['/registro-empresa', 'Soy empresa'],
  ],
  candidato: [
    ['/', 'Vacantes'],
    ['/mis-solicitudes', 'Mis solicitudes'],
  ],
  empresa: [
    ['/empresa/vacantes', 'Mis vacantes'],
    ['/empresa/publicar', 'Publicar vacante'],
    ['/empresa/solicitudes', 'Solicitudes'],
  ],
}

export default function Encabezado() {
  const { perfil, cerrarSesion } = useAuth()
  const navigate = useNavigate()
  const menu = MENUS[perfil?.rol] ?? MENUS.visitante

  async function salir() {
    await cerrarSesion()
    navigate('/', { state: { mensaje: 'Cerraste sesión. ¡Vuelve pronto!' } })
  }

  return (
    <header className="encabezado">
      <div className="contenedor encabezado__interior">
        <Link className="logo" to={perfil?.rol === 'empresa' ? '/empresa/vacantes' : '/'}>
          <img src="/img/logo.svg" alt="" width="32" height="32" />
          <span>AMAC Empleo</span>
        </Link>

        <nav className="nav-principal" aria-label="Navegación principal">
          <ul className="nav-principal__lista">
            {menu.map(([ruta, texto]) => (
              <li key={ruta}>
                {/* NavLink agrega aria-current="page" a la página actual */}
                <NavLink to={ruta} end>
                  {texto}
                </NavLink>
              </li>
            ))}
            {perfil && (
              <li>
                <button className="nav-principal__boton" type="button" onClick={salir}>
                  Cerrar sesión
                </button>
              </li>
            )}
          </ul>
        </nav>

        {/* RF-052: botón de ayuda / llamar a AMAC siempre visible */}
        <a className="boton boton--ayuda" href={`tel:${TEL_AMAC}`}>
          <Icono nombre="telefono-blanco" />
          <span className="boton__texto-corto">Ayuda</span>
          <span className="boton__texto-largo">Ayuda: llamar a AMAC</span>
        </a>
      </div>
    </header>
  )
}
