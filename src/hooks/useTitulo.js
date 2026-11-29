import { useEffect } from 'react'

// Cambia el título de la pestaña en cada página (lo leen los lectores de pantalla).
export default function useTitulo(titulo) {
  useEffect(() => {
    document.title = `${titulo} | AMAC Empleo`
  }, [titulo])
}
