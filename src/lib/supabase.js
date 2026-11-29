// Cliente de Supabase: una sola instancia para toda la aplicación.
// Las llaves vienen de variables de entorno (.env.local en tu compu,
// Environment Variables en Vercel). Solo se usa la publishable key:
// la seguridad real la ponen las políticas RLS de la base de datos.
import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const llave = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!url || !llave) {
  console.error('Faltan VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY en .env.local')
}

export const supabase = createClient(url ?? 'http://localhost', llave ?? 'sin-llave')
