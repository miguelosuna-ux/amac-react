// Contexto de sesión: guarda quién está conectado y su perfil (rol, nombre, aprobado…)
// para que cualquier componente lo lea con useAuth() sin pasar props por todos lados.
import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [sesion, setSesion] = useState(undefined) // undefined = todavía no sabemos
  // Guardamos a qué usuario pertenece el perfil cargado, para saber si ya está al día
  const [perfilCargado, setPerfilCargado] = useState({ id: null, datos: null })

  // 1) Escuchar la sesión: al abrir la página, al iniciar y al cerrar sesión
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSesion(data.session))
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_evento, nuevaSesion) => {
      setSesion(nuevaSesion)
    })
    return () => subscription.unsubscribe()
  }, [])

  // 2) Cada vez que cambia el usuario, cargar su perfil de la tabla perfiles
  const usuarioId = sesion?.user.id ?? null

  const recargarPerfil = useCallback(async () => {
    if (!usuarioId) return
    const { data } = await supabase.from('perfiles').select('*').eq('id', usuarioId).single()
    setPerfilCargado({ id: usuarioId, datos: data })
  }, [usuarioId])

  useEffect(() => {
    recargarPerfil()
  }, [recargarPerfil])

  // Seguimos "cargando" mientras no sepamos la sesión o el perfil no sea del usuario actual
  const cargando = sesion === undefined || (usuarioId !== null && perfilCargado.id !== usuarioId)
  const perfil = usuarioId !== null && perfilCargado.id === usuarioId ? perfilCargado.datos : null

  // RF-009: cerrar sesión
  async function cerrarSesion() {
    await supabase.auth.signOut()
  }

  return (
    <AuthContext.Provider value={{ sesion, perfil, cargando, cerrarSesion, recargarPerfil }}>
      {children}
    </AuthContext.Provider>
  )
}

// oxlint-disable-next-line react/only-export-components -- el hook vive junto a su contexto
export const useAuth = () => useContext(AuthContext)
