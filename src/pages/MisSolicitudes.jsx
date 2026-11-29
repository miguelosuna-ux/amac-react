// RF-005: mis solicitudes · RF-006: cancelar (con confirmación)
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { fecha } from '../lib/formato'
import useTitulo from '../hooks/useTitulo'
import EtiquetaEstatus from '../components/EtiquetaEstatus'
import DatosConIcono from '../components/DatosConIcono'
import EstadoVacio from '../components/EstadoVacio'
import Aviso from '../components/Aviso'
import Cargando from '../components/Cargando'

const SE_PUEDE_CANCELAR = ['Enviada', 'En revisión']

export default function MisSolicitudes() {
  useTitulo('Mis solicitudes')
  const { perfil } = useAuth()
  const [solicitudes, setSolicitudes] = useState([])
  const [cargando, setCargando] = useState(true)
  const [mensaje, setMensaje] = useState(null)

  const cargar = useCallback(async () => {
    const { data } = await supabase
      .from('solicitudes')
      .select('id, estatus, creada_en, actualizada_en, vacante:vacantes(id, titulo, empresa:perfiles(nombre))')
      .eq('candidato_id', perfil.id)
      .order('creada_en', { ascending: false })
    setSolicitudes(data ?? [])
    setCargando(false)
  }, [perfil.id])

  useEffect(() => {
    cargar()
  }, [cargar])

  async function cancelar(solicitud) {
    if (!window.confirm(`¿Seguro que quieres cancelar tu solicitud a "${solicitud.vacante.titulo}"?`)) return
    const { data, error } = await supabase
      .from('solicitudes')
      .update({ estatus: 'Cancelada' })
      .eq('id', solicitud.id)
      .select()
    if (error || data.length === 0) {
      setMensaje({ tipo: 'error', texto: 'No se pudo cancelar: la empresa ya respondió a esta solicitud.' })
    } else {
      setMensaje({ tipo: 'exito', texto: 'Tu solicitud fue cancelada.' })
    }
    cargar()
  }

  return (
    <>
      <div className="cabecera-pagina">
        <h1>Mis solicitudes</h1>
        <p className="texto-secundario">
          Hola, {perfil.nombre.split(' ')[0]}. Aquí ves el estatus de cada trabajo al que te postulaste.
        </p>
      </div>

      <div className="pila">
        {mensaje && <Aviso tipo={mensaje.tipo} titulo={mensaje.texto} />}
        {cargando && <Cargando texto="Cargando tus solicitudes…" />}

        {!cargando && solicitudes.length === 0 && (
          <EstadoVacio titulo="Aún no te has postulado a ninguna vacante.">
            <p className="texto-secundario">Cuando te postules, aquí verás si la empresa ya revisó tu solicitud.</p>
            <Link className="boton boton--primario" to="/">Buscar vacantes</Link>
          </EstadoVacio>
        )}

        {solicitudes.length > 0 && (
          <section className="pila pila--compacta" aria-labelledby="titulo-lista">
            <h2 className="titulo-seccion" id="titulo-lista">Tus solicitudes ({solicitudes.length})</h2>
            <ul className="lista-solicitudes">
              {solicitudes.map((s) => (
                <li key={s.id}>
                  <article className="tarjeta solicitud">
                    <div className="solicitud__info">
                      <h3 className="tarjeta__titulo">{s.vacante?.titulo}</h3>
                      <p className="tarjeta-vacante__empresa">{s.vacante?.empresa?.nombre}</p>
                      <DatosConIcono
                        datos={[
                          ['calendario', 'Enviada', fecha(s.creada_en)],
                          ...(s.actualizada_en ? [['reloj', 'Último cambio', fecha(s.actualizada_en)]] : []),
                        ]}
                      />
                    </div>
                    <div className="solicitud__acciones">
                      <EtiquetaEstatus estatus={s.estatus} />
                      <Link className="boton boton--secundario" to={`/vacantes/${s.vacante?.id}`}>
                        Ver vacante<span className="solo-lector">: {s.vacante?.titulo}</span>
                      </Link>
                      {SE_PUEDE_CANCELAR.includes(s.estatus) && (
                        <button className="boton boton--peligro" type="button" onClick={() => cancelar(s)}>
                          Cancelar solicitud<span className="solo-lector">: {s.vacante?.titulo}</span>
                        </button>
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
