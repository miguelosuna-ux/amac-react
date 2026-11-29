// RF-001, RF-002, RF-007: listado de vacantes activas con búsqueda y filtros
import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { CATEGORIAS, HORARIOS } from '../lib/formato'
import useTitulo from '../hooks/useTitulo'
import TarjetaVacante from '../components/TarjetaVacante'
import CampoFormulario from '../components/CampoFormulario'
import EstadoVacio from '../components/EstadoVacio'
import Aviso from '../components/Aviso'
import Cargando from '../components/Cargando'

export default function ListadoVacantes() {
  useTitulo('Vacantes disponibles')
  const mensaje = useLocation().state?.mensaje

  const [vacantes, setVacantes] = useState([])
  const [texto, setTexto] = useState('')        // lo que se escribe en el cuadro
  const [busqueda, setBusqueda] = useState('')  // lo que se busca al presionar "Buscar"
  const [horario, setHorario] = useState('')
  const [categoria, setCategoria] = useState('')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  // Se vuelve a consultar cada vez que cambia la búsqueda o un filtro
  useEffect(() => {
    let vigente = true // evita mostrar una respuesta vieja si el usuario cambia rápido el filtro

    async function cargar() {
      setCargando(true)
      let consulta = supabase
        .from('vacantes')
        .select('id, titulo, sueldo, ubicacion, horario, categoria, empresa:perfiles(nombre)') // JOIN con la empresa
        .eq('estado', 'activa')
        .order('creada_en', { ascending: false })

      // Quitamos caracteres que rompen el filtro .or() de Supabase
      const limpia = busqueda.replace(/[,()%*\\]/g, ' ').trim()
      if (limpia) consulta = consulta.or(`titulo.ilike.%${limpia}%,ubicacion.ilike.%${limpia}%`)
      if (horario) consulta = consulta.eq('horario', horario)
      if (categoria) consulta = consulta.eq('categoria', categoria)

      const { data, error } = await consulta
      if (!vigente) return
      if (error) {
        setError('No pudimos cargar las vacantes. Revisa tu conexión e intenta de nuevo.')
        setVacantes([])
      } else {
        setError('')
        setVacantes(data)
      }
      setCargando(false)
    }

    cargar()
    return () => {
      vigente = false
    }
  }, [busqueda, horario, categoria])

  function buscar(evento) {
    evento.preventDefault()
    setBusqueda(texto)
  }

  function limpiar() {
    setTexto('')
    setBusqueda('')
    setHorario('')
    setCategoria('')
  }

  const hayFiltros = busqueda || horario || categoria

  return (
    <>
      <div className="cabecera-pagina">
        <h1>Encuentra trabajo cerca de ti</h1>
        <p className="texto-secundario">Vacantes de empresas que valoran tu experiencia.</p>
      </div>

      <div className="pila">
        {mensaje && <Aviso tipo="exito" titulo={mensaje} />}

        <section className="tarjeta" aria-labelledby="titulo-buscar">
          <h2 className="titulo-seccion" id="titulo-buscar">Buscar vacantes</h2>
          <form className="buscador--filtros" role="search" onSubmit={buscar}>
            <CampoFormulario
              id="busqueda"
              etiqueta="Puesto o ubicación"
              type="search"
              placeholder="Ej. cajero, Guadalupe"
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
            />
            <CampoFormulario
              id="horario"
              etiqueta="Horario"
              como="select"
              textoVacio="Cualquier horario"
              opciones={HORARIOS}
              value={horario}
              onChange={(e) => setHorario(e.target.value)}
            />
            <CampoFormulario
              id="categoria"
              etiqueta="Categoría"
              como="select"
              textoVacio="Todas"
              opciones={CATEGORIAS}
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
            />
            <button className="boton boton--primario" type="submit">Buscar</button>
          </form>
          {hayFiltros && (
            <button className="boton boton--secundario" type="button" onClick={limpiar}>
              Limpiar búsqueda y filtros
            </button>
          )}
        </section>

        <section className="pila pila--compacta" aria-labelledby="titulo-resultados">
          <h2 className="titulo-seccion" id="titulo-resultados">
            {cargando ? 'Vacantes' : `${vacantes.length} ${vacantes.length === 1 ? 'vacante encontrada' : 'vacantes encontradas'}`}
          </h2>

          {cargando && <Cargando texto="Cargando vacantes…" />}
          {error && <Aviso tipo="error" titulo={error} />}

          {!cargando && !error && vacantes.length === 0 && (
            <EstadoVacio icono="buscar" titulo="No hay vacantes para mostrar">
              <p className="texto-secundario">Prueba con otra palabra o quita algunos filtros.</p>
              {hayFiltros && (
                <button className="boton boton--secundario" type="button" onClick={limpiar}>
                  Ver todas las vacantes
                </button>
              )}
            </EstadoVacio>
          )}

          {!cargando && vacantes.length > 0 && (
            <ul className="lista-vacantes lista-vacantes--3">
              {vacantes.map((v) => (
                <li key={v.id}>
                  <TarjetaVacante vacante={v} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  )
}
