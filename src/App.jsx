import { useEffect, useRef } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import Encabezado from './components/Encabezado'
import Pie from './components/Pie'
import RutaProtegida from './components/RutaProtegida'
import ListadoVacantes from './pages/ListadoVacantes'
import DetalleVacante from './pages/DetalleVacante'
import Login from './pages/Login'
import RegistroCandidato from './pages/RegistroCandidato'
import RegistroEmpresa from './pages/RegistroEmpresa'
import MisSolicitudes from './pages/MisSolicitudes'
import EmpresaVacantes from './pages/EmpresaVacantes'
import PublicarVacante from './pages/PublicarVacante'
import SolicitudesRecibidas from './pages/SolicitudesRecibidas'
import NoEncontrada from './pages/NoEncontrada'

export default function App() {
  const { pathname } = useLocation()
  const principal = useRef(null)
  const primeraVez = useRef(true)

  // Al cambiar de página: subir al inicio y mover el foco al contenido,
  // para que el lector de pantalla anuncie la nueva página.
  useEffect(() => {
    if (primeraVez.current) {
      primeraVez.current = false
      return
    }
    window.scrollTo(0, 0)
    principal.current?.focus()
  }, [pathname])

  return (
    <>
      <a className="saltar-contenido" href="#principal">Saltar al contenido</a>
      <Encabezado />
      <main id="principal" className="principal" tabIndex={-1} ref={principal}>
        <div className="contenedor">
          <Routes>
            {/* Públicas */}
            <Route path="/" element={<ListadoVacantes />} />
            <Route path="/vacantes/:id" element={<DetalleVacante />} />
            <Route path="/login" element={<Login />} />
            <Route path="/registro" element={<RegistroCandidato />} />
            <Route path="/registro-empresa" element={<RegistroEmpresa />} />

            {/* Solo candidatos */}
            <Route
              path="/mis-solicitudes"
              element={<RutaProtegida rol="candidato"><MisSolicitudes /></RutaProtegida>}
            />

            {/* Solo empresas */}
            <Route
              path="/empresa/vacantes"
              element={<RutaProtegida rol="empresa"><EmpresaVacantes /></RutaProtegida>}
            />
            <Route
              path="/empresa/publicar"
              element={<RutaProtegida rol="empresa"><PublicarVacante /></RutaProtegida>}
            />
            <Route
              path="/empresa/solicitudes"
              element={<RutaProtegida rol="empresa"><SolicitudesRecibidas /></RutaProtegida>}
            />

            <Route path="*" element={<NoEncontrada />} />
          </Routes>
        </div>
      </main>
      <Pie />
    </>
  )
}
