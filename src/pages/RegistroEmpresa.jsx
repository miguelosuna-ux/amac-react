// RF-015: registro de empresa (versión simplificada)
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { esCorreo, esTelefono, GIROS, soloDigitos } from '../lib/formato'
import { enfocarPrimerError, mensajeRegistro } from '../lib/formularios'
import useTitulo from '../hooks/useTitulo'
import CampoFormulario from '../components/CampoFormulario'
import ResumenErrores from '../components/ResumenErrores'
import Aviso from '../components/Aviso'

const VACIO = { nombre: '', giro: '', telefono: '', correo: '', contrasena: '', contrasena2: '' }

function validar(d) {
  const e = {}
  if (!d.nombre.trim()) e.nombre = 'Escribe el nombre de la empresa.'
  if (!d.giro) e.giro = 'Elige el giro de la empresa.'
  if (!esTelefono(d.telefono)) e.telefono = 'El teléfono debe tener 10 dígitos.'
  if (!esCorreo(d.correo.trim())) e.correo = 'Escribe un correo válido.'
  if (d.contrasena.length < 8) e.contrasena = 'La contraseña debe tener al menos 8 caracteres.'
  else if (d.contrasena !== d.contrasena2) e.contrasena2 = 'Las contraseñas no coinciden.'
  return e
}

export default function RegistroEmpresa() {
  useTitulo('Registrar empresa')
  const navigate = useNavigate()
  const [datos, setDatos] = useState(VACIO)
  const [errores, setErrores] = useState({})
  const [errorGeneral, setErrorGeneral] = useState('')
  const [revisaCorreo, setRevisaCorreo] = useState(false)
  const [enviando, setEnviando] = useState(false)

  const cambiar = (e) => setDatos({ ...datos, [e.target.name]: e.target.value })

  async function registrar(evento) {
    evento.preventDefault()
    const nuevos = validar(datos)
    setErrores(nuevos)
    if (Object.keys(nuevos).length > 0) {
      enfocarPrimerError(nuevos)
      return
    }
    setEnviando(true)
    setErrorGeneral('')
    const { data, error } = await supabase.auth.signUp({
      email: datos.correo.trim(),
      password: datos.contrasena,
      options: {
        data: { rol: 'empresa', nombre: datos.nombre.trim(), telefono: soloDigitos(datos.telefono), giro: datos.giro },
      },
    })
    setEnviando(false)
    if (error) {
      setErrorGeneral(mensajeRegistro(error))
      return
    }
    if (data.session) {
      navigate('/empresa/vacantes', { state: { mensaje: '¡Tu empresa fue registrada! Ya puedes publicar vacantes.' } })
    } else {
      setRevisaCorreo(true)
    }
  }

  if (revisaCorreo) {
    return (
      <div className="angosto pila">
        <h1>Revisa tu correo</h1>
        <Aviso tipo="exito" titulo="La cuenta de tu empresa fue creada.">
          Te enviamos un correo para confirmarla. Después podrás iniciar sesión.
        </Aviso>
        <Link className="boton boton--primario" to="/login">Ir a iniciar sesión</Link>
      </div>
    )
  }

  return (
    <div className="angosto">
      <div className="cabecera-pagina">
        <h1>Registra tu empresa</h1>
        <p className="texto-secundario">
          Publica vacantes y encuentra personal con experiencia. Los campos con{' '}
          <span className="obligatorio">*</span> son obligatorios.
        </p>
      </div>

      <form className="pila" onSubmit={registrar} noValidate>
        <ResumenErrores errores={errores} />
        {errorGeneral && <Aviso tipo="error" titulo={errorGeneral} />}

        <fieldset className="grupo-campos">
          <legend>1. Datos de la empresa</legend>
          <CampoFormulario id="nombre" etiqueta="Nombre de la empresa" obligatorio autoComplete="organization"
            value={datos.nombre} onChange={cambiar} error={errores.nombre} />
          <div className="campos-2">
            <CampoFormulario id="giro" etiqueta="Giro" obligatorio como="select" textoVacio="Elige una opción"
              opciones={GIROS} value={datos.giro} onChange={cambiar} error={errores.giro} />
            <CampoFormulario id="telefono" etiqueta="Teléfono" obligatorio type="tel" autoComplete="tel"
              ayuda="10 dígitos."
              value={datos.telefono} onChange={cambiar} error={errores.telefono} />
          </div>
        </fieldset>

        <fieldset className="grupo-campos">
          <legend>2. Acceso</legend>
          <CampoFormulario id="correo" etiqueta="Correo electrónico" obligatorio type="email" autoComplete="email"
            value={datos.correo} onChange={cambiar} error={errores.correo} />
          <div className="campos-2">
            <CampoFormulario id="contrasena" etiqueta="Contraseña" obligatorio type="password" autoComplete="new-password"
              ayuda="Mínimo 8 caracteres."
              value={datos.contrasena} onChange={cambiar} error={errores.contrasena} />
            <CampoFormulario id="contrasena2" etiqueta="Repite tu contraseña" obligatorio type="password" autoComplete="new-password"
              value={datos.contrasena2} onChange={cambiar} error={errores.contrasena2} />
          </div>
        </fieldset>

        <button className="boton boton--primario boton--bloque" type="submit" disabled={enviando}>
          {enviando ? 'Registrando…' : 'Registrar mi empresa'}
        </button>
        <p>¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link></p>
      </form>
    </div>
  )
}
