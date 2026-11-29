// RF-003 detalle, RF-051 llamar, RF-004 / RF-054 postularse
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { dinero, enlaceTelefono, fecha, telefonoLegible } from '../lib/formato'
import useTitulo from '../hooks/useTitulo'
import DatosConIcono from '../components/DatosConIcono'
import Aviso from '../components/Aviso'
import Cargando from '../components/Cargando'
import EstadoVacio from '../components/EstadoVacio'
import EtiquetaEstatus from '../components/EtiquetaEstatus'
import Icono from '../components/Icono'

export default function DetalleVacante() {
  const { id } = useParams()
  const { perfil } = useAuth()

  const [vacante, setVacante] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [miSolicitud, setMiSolicitud] = useState(null) // si ya me postulé a esta vacante
  const [mensaje, setMensaje] = useState(null)         // { tipo, texto }
  const [enviando, setEnviando] = useState(false)

  useTitulo(vacante ? vacante.titulo : 'Detalle de vacante')

  // Cargar la vacante con el nombre de la empresa
  useEffect(() => {
    async function cargar() {
      setCargando(true)
      const { data } = await supabase
        .from('vacantes')
        .select('*, empresa:perfiles(nombre)')
        .eq('id', id)
        .maybeSingle()
      setVacante(data)
      setCargando(false)
    }
    cargar()
  }, [id])

  // Si es candidato, revisar si ya se postuló
  const candidatoId = perfil?.rol === 'candidato' ? perfil.id : null
  useEffect(() => {
    if (!candidatoId) return
    supabase
      .from('solicitudes')
      .select('estatus, creada_en')
      .eq('vacante_id', id)
      .eq('candidato_id', candidatoId)
      .maybeSingle()
      .then(({ data }) => setMiSolicitud(data))
  }, [id, candidatoId])

  async function postularme() {
    setEnviando(true)
    setMensaje(null)
    const { error } = await supabase
      .from('solicitudes')
      .insert({ vacante_id: vacante.id, candidato_id: perfil.id })

    if (error?.code === '23505') {
      // restricción unique (vacante_id, candidato_id) de la base de datos
      setMensaje({ tipo: 'error', texto: 'Ya te postulaste a esta vacante. Puedes ver su estatus en "Mis solicitudes".' })
    } else if (error) {
      // la política RLS rechaza a candidatos no aprobados
      setMensaje({ tipo: 'error', texto: 'Tu registro aún no ha sido aprobado por AMAC. Por favor espera; te avisaremos.' })
    } else {
      setMiSolicitud({ estatus: 'Enviada', creada_en: new Date().toISOString() })
      setMensaje({ tipo: 'exito', texto: '¡Listo! Tu solicitud fue enviada.' })
    }
    setEnviando(false)
  }

  if (cargando) return <Cargando texto="Cargando vacante…" />

  if (!vacante) {
    return (
      <>
        <h1>Vacante no disponible</h1>
        <EstadoVacio titulo="Esta vacante no existe o ya no está publicada.">
          <Link className="boton boton--primario" to="/">Ver otras vacantes</Link>
        </EstadoVacio>
      </>
    )
  }

  return (
    <>
      <Link className="enlace-volver" to="/">
        <Icono nombre="flecha-izquierda" />
        Volver a vacantes
      </Link>

      <div className="detalle">
        <header className="tarjeta detalle__cabecera">
          <span className="categoria">{vacante.categoria}</span>
          <h1>{vacante.titulo}</h1>
          <p className="tarjeta-vacante__empresa">{vacante.empresa?.nombre}</p>
          <DatosConIcono
            datos={[
              ['ubicacion', 'Ubicación', vacante.ubicacion],
              ['reloj', 'Horario', vacante.horario],
              ['dinero', 'Sueldo', `${dinero(vacante.sueldo)} al mes`],
              ['calendario', 'Publicada', fecha(vacante.creada_en)],
            ]}
          />
          {vacante.estado !== 'activa' && (
            <Aviso tipo="info" titulo="Esta vacante ya no recibe solicitudes nuevas." />
          )}
        </header>

        <aside className="tarjeta detalle__lateral" aria-labelledby="titulo-postular">
          <h2 className="titulo-seccion" id="titulo-postular">Postúlate a esta vacante</h2>
          <p className="texto-secundario">Sueldo mensual</p>
          <p className="sueldo">{dinero(vacante.sueldo)}</p>

          <ZonaPostulacion
            perfil={perfil}
            vacante={vacante}
            miSolicitud={miSolicitud}
            enviando={enviando}
            onPostular={postularme}
          />
          {mensaje && (
            <Aviso tipo={mensaje.tipo} titulo={mensaje.texto}>
              {mensaje.tipo === 'exito' && <Link to="/mis-solicitudes">Ver mis solicitudes</Link>}
            </Aviso>
          )}

          {/* RF-051: el botón Llamar solo aparece si la vacante tiene teléfono */}
          {vacante.telefono_contacto && (
            <>
              <hr className="separador" />
              <p><strong>¿Tienes dudas sobre la vacante?</strong> Llama directamente a la empresa.</p>
              <a className="boton boton--secundario boton--bloque" href={enlaceTelefono(vacante.telefono_contacto)}>
                <Icono nombre="telefono" />
                Llamar al {telefonoLegible(vacante.telefono_contacto)}
              </a>
            </>
          )}
        </aside>

        <div className="pila detalle__contenido">
          {[
            ['¿Qué harás?', vacante.descripcion],
            ['Requisitos', vacante.requisitos],
            ['Prestaciones', vacante.prestaciones],
          ].map(([titulo, contenido]) => (
            <section className="tarjeta" key={titulo}>
              <h2>{titulo}</h2>
              <p className="texto-largo">{contenido}</p>
            </section>
          ))}
        </div>
      </div>
    </>
  )
}

// Lo que se muestra en el recuadro según quién visita la vacante
function ZonaPostulacion({ perfil, vacante, miSolicitud, enviando, onPostular }) {
  if (!perfil) {
    return (
      <>
        <p>Para postularte necesitas una cuenta de candidato.</p>
        <Link className="boton boton--primario boton--bloque" to="/login" state={{ desde: `/vacantes/${vacante.id}` }}>
          Inicia sesión para postularte
        </Link>
        <Link className="boton boton--secundario boton--bloque" to="/registro">Crear cuenta</Link>
      </>
    )
  }

  if (perfil.rol !== 'candidato') {
    return <p className="texto-secundario">Las cuentas de empresa no pueden postularse a vacantes.</p>
  }

  return (
    <>
      {!perfil.aprobado && (
        <Aviso tipo="info" titulo="Tu registro está en revisión">
          AMAC debe aprobar tu cuenta antes de que puedas postularte.
        </Aviso>
      )}
      {miSolicitud && (
        <div className="pila pila--compacta">
          <p>Te postulaste el {fecha(miSolicitud.creada_en)}.</p>
          <EtiquetaEstatus estatus={miSolicitud.estatus} />
        </div>
      )}
      {vacante.estado === 'activa' && (
        <button className="boton boton--primario boton--bloque" type="button" onClick={onPostular} disabled={enviando}>
          {enviando ? 'Enviando…' : 'Postularme'}
        </button>
      )}
    </>
  )
}
