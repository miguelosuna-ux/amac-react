import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Cargando from './Cargando'

// RF-010: solo deja ver la página al rol indicado.
// Ojo: esto solo ESCONDE pantallas; la seguridad real está en las políticas RLS.
export default function RutaProtegida({ rol, children }) {
  const { perfil, cargando } = useAuth()
  const location = useLocation()

  if (cargando) return <Cargando />
  if (!perfil) return <Navigate to="/login" replace state={{ desde: location.pathname }} />
  if (perfil.rol !== rol) return <Navigate to="/" replace />
  return children
}
