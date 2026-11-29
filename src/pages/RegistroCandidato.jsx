// RF-011, RF-012, RF-013: registro de candidato
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { esCorreo, esTelefono, soloDigitos } from '../lib/formato'
import { enfocarPrimerError, mensajeRegistro } from '../lib/formularios'
import useTitulo from '../hooks/useTitulo'
import CampoFormulario from '../components/CampoFormulario'
import ResumenErrores from '../components/ResumenErrores'
import Aviso from '../components/Aviso'

const VACIO = { nombre: '', correo: '', telefono: '', edad: '', colonia: '', experiencia: '', contrasena: '', contrasena2: '' }

function validar(d, terminos) {
  const e = {}
  if (!d.nombre.trim()) e.nombre = 'Escribe tu nombre completo.'
  if (!esCorreo(d.correo.trim())) e.correo = 'Escribe un correo válido, por ejemplo nombre@correo.com.'
  if (!esTelefono(d.telefono)) e.telefono = 'El teléfono debe tener 10 dígitos.'
  const edad = Number(d.edad)
  if (!Number.isInteger(edad) || edad < 18 || edad > 120) e.edad = 'Escribe tu edad en años (entre 18 y 120).'
  if (!d.colonia.trim()) e.colonia = 'Escribe tu colonia.'
  if (!d.experiencia.trim()) e.experiencia = 'Cuéntanos brevemente tu experiencia.'
  if (d.contrasena.length < 8) e.contrasena = 'La contraseña debe tener al menos 8 caracteres.'
  else if (d.contrasena !== d.contrasena2) e.contrasena2 = 'Las contraseñas no coinciden.'
  if (!terminos) e.terminos = 'Debes aceptar el aviso de privacidad y los términos.'
  return e
}

export default function RegistroCandidato() {
  useTitulo('Crear cuenta de candidato')
  const navigate = useNavigate()
  const [datos, setDatos] = useState(VACIO)
  const [terminos, setTerminos] = useState(false)
  const [errores, setErrores] = useState({})
  const [errorGeneral, setErrorGeneral] = useState('')
  const [revisaCorreo, setRevisaCorreo] = useState(false)
  const [enviando, setEnviando] = useState(false)

  const cambiar = (e) => setDatos({ ...datos, [e.target.name]: e.target.value })

  async function registrar(evento) {
    evento.preventDefault()
    const nuevos = validar(datos, terminos)
    setErrores(nuevos)
    if (Object.keys(nuevos).length > 0) {
      enfocarPrimerError(nuevos)
      return
    }
    setEnviando(true)
    setErrorGeneral('')
    // Los datos extra viajan en options.data y el trigger crear_perfil() los guarda en perfiles
    const { data, error } = await supabase.auth.signUp({
      email: datos.correo.trim(),
      password: datos.contrasena,
      options: {
        data: {
          rol: 'candidato',
          nombre: datos.nombre.trim(),
          telefono: soloDigitos(datos.telefono),
          edad: datos.edad,
          colonia: datos.colonia.trim(),
          experiencia: datos.experiencia.trim(),
        },
      },
    })
    setEnviando(false)
    if (error) {
      setErrorGeneral(mensajeRegistro(error))
      return
    }
    if (data.session) {
      navigate('/', {
        state: { mensaje: '¡Tu cuenta fue creada! AMAC revisará tu registro para que puedas postularte.' },
      })
    } else {
      setRevisaCorreo(true) // si Supabase tiene activada la confirmación por correo
    }
  }

  if (revisaCorreo) {
    return (
      <div className="angosto pila">
        <h1>Revisa tu correo</h1>
        <Aviso tipo="exito" titulo="Tu cuenta fue creada.">
          Te enviamos un correo para confirmarla. Después podrás iniciar sesión.
        </Aviso>
        <Link className="boton boton--primario" to="/login">Ir a iniciar sesión</Link>
      </div>
    )
  }

  return (
    <div className="angosto">
      <div className="cabecera-pagina">
        <h1>Crea tu cuenta</h1>
        <p className="texto-secundario">
          Solo te pedimos lo necesario. Los campos con <span className="obligatorio">*</span> son obligatorios.
        </p>
      </div>

      <form className="pila" onSubmit={registrar} noValidate>
        <ResumenErrores errores={errores} />
        {errorGeneral && <Aviso tipo="error" titulo={errorGeneral} />}

        <fieldset className="grupo-campos">
          <legend>1. Tus datos</legend>
          <CampoFormulario id="nombre" etiqueta="Nombre completo" obligatorio autoComplete="name"
            value={datos.nombre} onChange={cambiar} error={errores.nombre} />
          <div className="campos-2">
            <CampoFormulario id="edad" etiqueta="Edad" obligatorio type="number" inputMode="numeric" min="18" max="120"
              value={datos.edad} onChange={cambiar} error={errores.edad} />
            <CampoFormulario id="colonia" etiqueta="Colonia" obligatorio autoComplete="address-level3"
              value={datos.colonia} onChange={cambiar} error={errores.colonia} />
          </div>
        </fieldset>

        <fieldset className="grupo-campos">
          <legend>2. Contacto</legend>
          <div className="campos-2">
            <CampoFormulario id="telefono" etiqueta="Teléfono" obligatorio type="tel" autoComplete="tel"
              ayuda="10 dígitos. Ejemplo: 81 2345 6789"
              value={datos.telefono} onChange={cambiar} error={errores.telefono} />
            <CampoFormulario id="correo" etiqueta="Correo electrónico" obligatorio type="email" autoComplete="email"
              ayuda="Lo usarás para iniciar sesión."
              value={datos.correo} onChange={cambiar} error={errores.correo} />
          </div>
        </fieldset>

        <fieldset className="grupo-campos">
          <legend>3. Tu experiencia</legend>
          <CampoFormulario id="experiencia" etiqueta="¿En qué has trabajado?" obligatorio como="textarea"
            ayuda="Ejemplo: Fui cajera 12 años en una tienda de ropa."
            value={datos.experiencia} onChange={cambiar} error={errores.experiencia} />
        </fieldset>

        <fieldset className="grupo-campos">
          <legend>4. Tu contraseña</legend>
          <div className="campos-2">
            <CampoFormulario id="contrasena" etiqueta="Contraseña" obligatorio type="password" autoComplete="new-password"
              ayuda="Mínimo 8 caracteres."
              value={datos.contrasena} onChange={cambiar} error={errores.contrasena} />
            <CampoFormulario id="contrasena2" etiqueta="Repite tu contraseña" obligatorio type="password" autoComplete="new-password"
              value={datos.contrasena2} onChange={cambiar} error={errores.contrasena2} />
          </div>
        </fieldset>

        <div className="campo-formulario">
          <label className="opcion">
            <input
              type="checkbox"
              id="terminos"
              checked={terminos}
              onChange={(e) => setTerminos(e.target.checked)}
              aria-invalid={errores.terminos ? true : undefined}
              aria-describedby={errores.terminos ? 'terminos-error' : undefined}
            />
            Acepto el aviso de privacidad y los términos de uso de AMAC.
          </label>
          {errores.terminos && <p className="campo-formulario__error" id="terminos-error">{errores.terminos}</p>}
        </div>

        <button className="boton boton--primario boton--bloque" type="submit" disabled={enviando}>
          {enviando ? 'Creando tu cuenta…' : 'Crear mi cuenta'}
        </button>
        <p>¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link></p>
      </form>
    </div>
  )
}
