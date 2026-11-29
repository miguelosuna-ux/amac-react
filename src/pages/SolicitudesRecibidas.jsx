// RF-022: solicitudes recibidas · RF-024: cambiar estatus (y fecha del cambio)
import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { enlaceTelefono, fecha, telefonoLegible } from '../lib/formato'
import useTitulo from '../hooks/useTitulo'
import CampoFormulario from '../components/CampoFormulario'
import EtiquetaEstatus from '../components/EtiquetaEstatus'
import EstadoVacio from '../components/EstadoVacio'
import Aviso from '../components/Aviso'
import Cargando from '../components/Cargando'
import Icono from '../components/Icono'

const ACCIONES = [
  ['En revisión', 'Marcar en revisión', 'boton--secundario'],
  ['Aceptada', 'Aceptar', 'boton--primario'],
  ['Rechazada', 'Rechazar', 'boton--peligro'],
]

export default function SolicitudesRecibidas() {
  useTitulo('Solicitudes recibidas')
  const { perfil } = useAuth()
  const [parametros, setParametros] = useSearchParams()
  const vacanteId = parametros.get('vacante') ?? ''

  const [misVacantes, setMisVacantes] = useState([])
  const [solicitudes, setSolicitudes] = useState([])
  const [cargando, setCargando] = useState(true)
  const [mensaje, setMensaje] = useState(null)

  // Vacantes de la empresa, para el filtro
  useEffect(() => {
    supabase
      .from('vacantes')
      .select('id, titulo')
      .eq('empresa_id', perfil.id)
      .order('creada_en', { ascending: false })
      .then(({ data }) => setMisVacantes(data ?? []))
  }, [perfil.id])

  const cargar = useCallback(async () => {
    let consulta = supabase
      .from('solicitudes')
      .select(
        'id, estatus, creada_en, actualizada_en, vacante:vacantes!inner(id, titulo, empresa_id), candidato:perfiles(nombre, edad, colonia, experiencia, telefono)',
      )
      .eq('vacante.empresa_id', perfil.id)
      .neq('estatus', 'Cancelada')
      .order('creada_en', { ascending: false })
    if (vacanteId) consulta = consulta.eq('vacante_id', vacanteId)
    const { data } = await consulta
    setSolicitudes(data ?? [])
    setCargando(false)
  }, [perfil.id, vacanteId])

  useEffect(() => {
    cargar()
  }, [cargar])

  async function cambiarEstatus(solicitud, estatus) {
    const { data, error } = await supabase
      .from('solicitudes')
      .update({ estatus })
      .eq('id', solicitud.id)
      .select()
    setMensaje(
      error || data.length === 0
        ? { tipo: 'error', texto: 'No se pudo cambiar el estatus. Es posible que el candidato la haya cancelado.' }
        : { tipo: 'exito', texto: `La solicitud de ${solicitud.candidato?.nombre} ahora está: ${estatus}.` },
    )
    cargar()
  }

  function filtrar(evento) {
    const valor = evento.target.value
    setParametros(valor ? { vacante: valor } : {})
  }

  return (
    <>
      <Link className="enlace-volver" to="/empresa/vacantes">
        <Icono nombre="flecha-izquierda" />
        Volver a mis vacantes
      </Link>
      <div className="cabecera-pagina">
        <h1>Solicitudes recibidas</h1>
        <p className="texto-secundario">Revisa a las personas que se postularon y responde a cada una.</p>
      </div>

      <div className="pila">
        <div className="filtro">
          <CampoFormulario
            id="filtro-vacante"
            etiqueta="Mostrar solicitudes de"
            como="select"
            textoVacio="Todas mis vacantes"
            opciones={misVacantes.map((v) => [String(v.id), v.titulo])}
            value={vacanteId}
            onChange={filtrar}
          />
        </div>
        {mensaje && <Aviso tipo={mensaje.tipo} titulo={mensaje.texto} />}
        {cargando && <Cargando texto="Cargando solicitudes…" />}

        {!cargando && solicitudes.length === 0 && (
          <EstadoVacio icono="usuarios" titulo="Todavía no hay solicitudes para mostrar.">
            <p className="texto-secundario">Cuando alguien se postule, aparecerá aquí.</p>
          </EstadoVacio>
        )}

        {solicitudes.length > 0 && (
          <section className="pila pila--compacta" aria-labelledby="titulo-candidatos">
            <h2 className="titulo-seccion" id="titulo-candidatos">
              {solicitudes.length} {solicitudes.length === 1 ? 'solicitud' : 'solicitudes'}
            </h2>
            <ul className="lista-solicitudes">
              {solicitudes.map((s) => (
                <li key={s.id}>
                  <article className="tarjeta">
                    <div className="tarjeta__cabecera">
                      <h3 className="tarjeta__titulo">{s.candidato?.nombre}</h3>
                      <EtiquetaEstatus estatus={s.estatus} />
                    </div>
                    <dl className="lista-datos">
                      <div><dt>Vacante</dt><dd>{s.vacante.titulo}</dd></div>
                      <div><dt>Edad</dt><dd>{s.candidato?.edad} años</dd></div>
                      <div><dt>Colonia</dt><dd>{s.candidato?.colonia}</dd></div>
                      <div><dt>Experiencia</dt><dd className="texto-largo">{s.candidato?.experiencia}</dd></div>
                      <div><dt>Se postuló</dt><dd>{fecha(s.creada_en)}</dd></div>
                      {s.actualizada_en && <div><dt>Último cambio</dt><dd>{fecha(s.actualizada_en)}</dd></div>}
                    </dl>
                    <div className="grupo-botones">
                      {ACCIONES.filter(([estatus]) => estatus !== s.estatus).map(([estatus, texto, clase]) => (
                        <button key={estatus} className={`boton ${clase}`} type="button" onClick={() => cambiarEstatus(s, estatus)}>
                          {texto}<span className="solo-lector">: {s.candidato?.nombre}</span>
                        </button>
                      ))}
                      {s.candidato?.telefono && (
                        <a className="boton boton--secundario" href={enlaceTelefono(s.candidato.telefono)}>
                          <Icono nombre="telefono" />
                          Llamar al {telefonoLegible(s.candidato.telefono)}
                        </a>
                      )}
                    </div>
                  </article>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  )
}
