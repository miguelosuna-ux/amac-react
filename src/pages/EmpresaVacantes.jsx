// RF-020: mis vacantes con número de solicitudes · RF-021: pausar / reactivar / cerrar
import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { dinero, fecha } from '../lib/formato'
import useTitulo from '../hooks/useTitulo'
import EtiquetaEstatus from '../components/EtiquetaEstatus'
import DatosConIcono from '../components/DatosConIcono'
import EstadoVacio from '../components/EstadoVacio'
import Aviso from '../components/Aviso'
import Cargando from '../components/Cargando'

export default function EmpresaVacantes() {
  useTitulo('Mis vacantes')
  const { perfil } = useAuth()
  const mensajeInicial = useLocation().state?.mensaje
  const [vacantes, setVacantes] = useState([])
  const [cargando, setCargando] = useState(true)
  const [mensaje, setMensaje] = useState(mensajeInicial ? { tipo: 'exito', texto: mensajeInicial } : null)

  const cargar = useCallback(async () => {
    const { data } = await supabase
      .from('vacantes')
      .select('id, titulo, sueldo, horario, estado, creada_en, solicitudes(count)') // cuenta las solicitudes de cada vacante
      .eq('empresa_id', perfil.id)
      .order('creada_en', { ascending: false })
    setVacantes(data ?? [])
    setCargando(false)
  }, [perfil.id])

  useEffect(() => {
    cargar()
  }, [cargar])

  async function cambiarEstado(vacante, estado) {
    if (estado === 'cerrada' && !window.confirm(`¿Cerrar "${vacante.titulo}"? Ya no se podrá reactivar.`)) return
    const { error } = await supabase.from('vacantes').update({ estado }).eq('id', vacante.id)
    const textos = { activa: 'reactivada', pausada: 'pausada', cerrada: 'cerrada' }
    setMensaje(
      error
        ? { tipo: 'error', texto: 'No se pudo actualizar la vacante. Intenta de nuevo.' }
        : { tipo: 'exito', texto: `La vacante "${vacante.titulo}" fue ${textos[estado]}.` },
    )
    cargar()
  }

  const contar = (v) => v.solicitudes?.[0]?.count ?? 0
  const activas = vacantes.filter((v) => v.estado === 'activa').length
  const totalSolicitudes = vacantes.reduce((suma, v) => suma + contar(v), 0)

  return (
    <>
      <div className="cabecera-pagina cabecera-pagina--con-accion">
        <div>
          <h1>Mis vacantes</h1>
          <p className="texto-secundario">{perfil.nombre} · Panel de empresa</p>
        </div>
        <Link className="boton boton--primario" to="/empresa/publicar">+ Publicar nueva vacante</Link>
      </div>

      <div className="pila">
        {mensaje && <Aviso tipo={mensaje.tipo} titulo={mensaje.texto} />}

        <section aria-labelledby="titulo-resumen">
          <h2 className="solo-lector" id="titulo-resumen">Resumen</h2>
          <ul className="estadisticas">
            <li className="tarjeta"><span className="estadistica__numero">{activas}</span><span className="estadistica__texto">Vacantes publicadas</span></li>
            <li className="tarjeta"><span className="estadistica__numero">{vacantes.length - activas}</span><span className="estadistica__texto">Pausadas o cerradas</span></li>
            <li className="tarjeta"><span className="estadistica__numero">{totalSolicitudes}</span><span className="estadistica__texto">Solicitudes recibidas</span></li>
          </ul>
        </section>

        {cargando && <Cargando texto="Cargando tus vacantes…" />}

        {!cargando && vacantes.length === 0 && (
          <EstadoVacio titulo="Todavía no has publicado vacantes.">
            <Link className="boton boton--primario" to="/empresa/publicar">Publicar mi primera vacante</Link>
          </EstadoVacio>
        )}

        {vacantes.length > 0 && (
          <section className="pila pila--compacta" aria-labelledby="titulo-vacantes">
            <h2 className="titulo-seccion" id="titulo-vacantes">Tus vacantes ({vacantes.length})</h2>
            <ul className="lista-solicitudes">
              {vacantes.map((v) => (
                <li key={v.id}>
                  <article className="tarjeta">
                    <div className="tarjeta__cabecera">
                      <h3 className="tarjeta__titulo">{v.titulo}</h3>
                      <EtiquetaEstatus estatus={v.estado} />
                    </div>
                    <DatosConIcono
                      datos={[
                        ['usuarios', null, `${contar(v)} ${contar(v) === 1 ? 'solicitud' : 'solicitudes'}`],
                        ['dinero', null, `${dinero(v.sueldo)} al mes · ${v.horario}`],
                        ['calendario', 'Publicada', fecha(v.creada_en)],
                      ]}
                    />
                    <div className="grupo-botones">
                      <Link className="boton boton--primario" to={`/empresa/solicitudes?vacante=${v.id}`}>
                        Ver solicitudes<span className="solo-lector">: {v.titulo}</span>
                      </Link>
                      {v.estado === 'activa' && (
                        <button className="boton boton--secundario" type="button" onClick={() => cambiarEstado(v, 'pausada')}>
                          Pausar<span className="solo-lector">: {v.titulo}</span>
                        </button>
                      )}
                      {v.estado === 'pausada' && (
                        <button className="boton boton--secundario" type="button" onClick={() => cambiarEstado(v, 'activa')}>
                          Reactivar<span className="solo-lector">: {v.titulo}</span>
                        </button>
                      )}
                      {v.estado !== 'cerrada' && (
                        <button className="boton boton--peligro" type="button" onClick={() => cambiarEstado(v, 'cerrada')}>
                          Cerrar<span className="solo-lector">: {v.titulo}</span>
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
