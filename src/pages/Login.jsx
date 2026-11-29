// RF-008: inicio de sesión (mensaje de error genérico)
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import useTitulo from '../hooks/useTitulo'
import CampoFormulario from '../components/CampoFormulario'
import Aviso from '../components/Aviso'

export default function Login() {
  useTitulo('Iniciar sesión')
  const navigate = useNavigate()
  const desde = useLocation().state?.desde
  const { perfil } = useAuth()

  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function entrar(evento) {
    evento.preventDefault()
    if (!correo.trim() || !contrasena) {
      setError('Escribe tu correo y tu contraseña.')
      return
    }
    setEnviando(true)
    setError('')
    const { data, error } = await supabase.auth.signInWithPassword({ email: correo.trim(), password: contrasena })
    if (error) {
      setError('Correo o contraseña incorrectos.') // no decimos cuál de los dos falló
      setEnviando(false)
      return
    }
    // Cada rol empieza en su propia página
    const { data: datosPerfil } = await supabase.from('perfiles').select('rol').eq('id', data.user.id).single()
    const inicio = datosPerfil?.rol === 'empresa' ? '/empresa/vacantes' : '/'
    navigate(desde ?? inicio, { replace: true })
  }

  return (
    <div className="muy-angosto">
      <section className="tarjeta" aria-labelledby="titulo-login">
        <div className="cabecera-pagina">
          <h1 id="titulo-login">Inicia sesión</h1>
          <p className="texto-secundario">Entra para postularte o administrar tus vacantes.</p>
        </div>

        {perfil && <Aviso tipo="info" titulo={`Ya iniciaste sesión como ${perfil.nombre}.`} />}
        {error && <Aviso tipo="error" titulo={error} />}

        <form className="pila" onSubmit={entrar} noValidate>
          <CampoFormulario
            id="correo"
            etiqueta="Correo electrónico"
            type="email"
            autoComplete="email"
            obligatorio
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
          />
          <CampoFormulario
            id="contrasena"
            etiqueta="Contraseña"
            type="password"
            autoComplete="current-password"
            obligatorio
            value={contrasena}
            onChange={(e) => setContrasena(e.target.value)}
          />
          <p><a href="tel:+528112345678">¿Olvidaste tu contraseña? Llámanos y te ayudamos</a></p>
          <button className="boton boton--primario boton--bloque" type="submit" disabled={enviando}>
            {enviando ? 'Entrando…' : 'Entrar'}
          </button>
        </form>

        <hr className="separador" />
        <p><strong>¿Aún no tienes cuenta?</strong></p>
        <Link className="boton boton--secundario boton--bloque" to="/registro">Crear cuenta de candidato</Link>
        <p><Link to="/registro-empresa">¿Eres empresa? Registra tu empresa</Link></p>
      </section>
    </div>
  )
}
