// RF-019: publicar vacante con todos los campos obligatorios validados
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { CATEGORIAS, esTelefono, HORARIOS, soloDigitos } from '../lib/formato'
import { enfocarPrimerError } from '../lib/formularios'
import useTitulo from '../hooks/useTitulo'
import CampoFormulario from '../components/CampoFormulario'
import ResumenErrores from '../components/ResumenErrores'
import Aviso from '../components/Aviso'
import Icono from '../components/Icono'

const VACIO = {
  titulo: '', sueldo: '', ubicacion: '', horario: '', categoria: '',
  descripcion: '', requisitos: '', prestaciones: '', telefono: '',
}

function validar(d, porTelefono) {
  const e = {}
  if (!d.titulo.trim()) e.titulo = 'Escribe el nombre del puesto.'
  if (!(Number(d.sueldo) > 0)) e.sueldo = 'Escribe un sueldo mensual mayor a 0.'
  if (!d.ubicacion.trim()) e.ubicacion = 'Escribe la ubicación del trabajo.'
  if (!d.horario) e.horario = 'Elige el horario.'
  if (!d.categoria) e.categoria = 'Elige la categoría.'
  if (!d.descripcion.trim()) e.descripcion = 'Describe qué hará la persona.'
  if (!d.requisitos.trim()) e.requisitos = 'Escribe los requisitos.'
  if (!d.prestaciones.trim()) e.prestaciones = 'Escribe las prestaciones.'
  if (porTelefono && !esTelefono(d.telefono)) e.telefono = 'El teléfono de contacto debe tener 10 dígitos.'
  return e
}

export default function PublicarVacante() {
  useTitulo('Publicar vacante')
  const { perfil } = useAuth()
  const navigate = useNavigate()
  const [datos, setDatos] = useState(VACIO)
  const [porTelefono, setPorTelefono] = useState(false)
  const [errores, setErrores] = useState({})
  const [errorGeneral, setErrorGeneral] = useState('')
  const [enviando, setEnviando] = useState(false)

  const cambiar = (e) => setDatos({ ...datos, [e.target.name]: e.target.value })

  async function publicar(evento) {
    evento.preventDefault()
    const nuevos = validar(datos, porTelefono)
    setErrores(nuevos)
    if (Object.keys(nuevos).length > 0) {
      enfocarPrimerError(nuevos)
      return
    }
    setEnviando(true)
    const { error } = await supabase.from('vacantes').insert({
      empresa_id: perfil.id,
      titulo: datos.titulo.trim(),
      sueldo: Number(datos.sueldo),
      ubicacion: datos.ubicacion.trim(),
      horario: datos.horario,
      categoria: datos.categoria,
      descripcion: datos.descripcion.trim(),
      requisitos: datos.requisitos.trim(),
      prestaciones: datos.prestaciones.trim(),
      telefono_contacto: porTelefono ? soloDigitos(datos.telefono) : null, // teléfono solo si lo eligió
    })
    setEnviando(false)
    if (error) {
      setErrorGeneral('No se pudo publicar la vacante. Revisa los datos e intenta de nuevo.')
      return
    }
    navigate('/empresa/vacantes', { state: { mensaje: `Tu vacante "${datos.titulo.trim()}" ya está publicada.` } })
  }

  return (
    <div className="angosto">
      <Link className="enlace-volver" to="/empresa/vacantes">
        <Icono nombre="flecha-izquierda" />
        Volver a mis vacantes
      </Link>
      <div className="cabecera-pagina">
        <h1>Publicar vacante</h1>
        <p className="texto-secundario">Todos los campos con <span className="obligatorio">*</span> son obligatorios.</p>
      </div>

      <form className="pila" onSubmit={publicar} noValidate>
        <ResumenErrores errores={errores} />
        {errorGeneral && <Aviso tipo="error" titulo={errorGeneral} />}

        <fieldset className="grupo-campos">
          <legend>1. El puesto</legend>
          <CampoFormulario id="titulo" etiqueta="Nombre del puesto" obligatorio ayuda="Ejemplo: Cajero(a) de medio tiempo"
            value={datos.titulo} onChange={cambiar} error={errores.titulo} />
          <div className="campos-2">
            <CampoFormulario id="sueldo" etiqueta="Sueldo mensual (pesos)" obligatorio type="number" inputMode="numeric" min="1"
              value={datos.sueldo} onChange={cambiar} error={errores.sueldo} />
            <CampoFormulario id="ubicacion" etiqueta="Ubicación" obligatorio ayuda="Municipio o colonia"
              value={datos.ubicacion} onChange={cambiar} error={errores.ubicacion} />
            <CampoFormulario id="horario" etiqueta="Horario" obligatorio como="select" textoVacio="Elige una opción"
              opciones={HORARIOS} value={datos.horario} onChange={cambiar} error={errores.horario} />
            <CampoFormulario id="categoria" etiqueta="Categoría" obligatorio como="select" textoVacio="Elige una opción"
              opciones={CATEGORIAS} value={datos.categoria} onChange={cambiar} error={errores.categoria} />
          </div>
        </fieldset>

        <fieldset className="grupo-campos">
          <legend>2. Detalles</legend>
          <CampoFormulario id="descripcion" etiqueta="¿Qué hará la persona?" obligatorio como="textarea"
            value={datos.descripcion} onChange={cambiar} error={errores.descripcion} />
          <CampoFormulario id="requisitos" etiqueta="Requisitos" obligatorio como="textarea"
            value={datos.requisitos} onChange={cambiar} error={errores.requisitos} />
          <CampoFormulario id="prestaciones" etiqueta="Prestaciones" obligatorio como="textarea"
            value={datos.prestaciones} onChange={cambiar} error={errores.prestaciones} />
        </fieldset>

        <fieldset className="grupo-campos">
          <legend>3. Postulaciones</legend>
          <fieldset className="grupo-opciones">
            <legend>¿Cómo quieres recibir postulaciones?</legend>
            <div className="opciones">
              <label className="opcion">
                <input type="radio" name="recepcion" checked={!porTelefono} onChange={() => setPorTelefono(false)} />
                Solo por la plataforma
              </label>
              <label className="opcion">
                <input type="radio" name="recepcion" checked={porTelefono} onChange={() => setPorTelefono(true)} />
                Por la plataforma y también por teléfono
              </label>
            </div>
          </fieldset>
          {porTelefono && (
            <CampoFormulario id="telefono" etiqueta="Teléfono de contacto" obligatorio type="tel"
              ayuda="Aparecerá un botón «Llamar» en la vacante."
              value={datos.telefono} onChange={cambiar} error={errores.telefono} />
          )}
        </fieldset>

        <button className="boton boton--primario boton--bloque" type="submit" disabled={enviando}>
          {enviando ? 'Publicando…' : 'Publicar vacante'}
        </button>
      </form>
    </div>
  )
}
