// Funciones pequeñas para mostrar datos de forma legible.

export function dinero(cantidad) {
  return Number(cantidad).toLocaleString('es-MX', {
    style: 'currency',
    currency: 'MXN',
    maximumFractionDigits: 0,
  })
}

export function fecha(valor) {
  if (!valor) return ''
  return new Date(valor).toLocaleDateString('es-MX', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

// "81 2345 6789" → "+528123456789" para usar en <a href="tel:...">
export function enlaceTelefono(telefono) {
  return 'tel:+52' + String(telefono).replace(/\D/g, '').slice(-10)
}

export function telefonoLegible(telefono) {
  const d = String(telefono).replace(/\D/g, '').slice(-10)
  return d.length === 10 ? `${d.slice(0, 2)} ${d.slice(2, 6)} ${d.slice(6)}` : telefono
}

export const HORARIOS = ['Matutino', 'Vespertino', 'Medio tiempo', 'Fines de semana']
export const CATEGORIAS = ['Comercio', 'Salud', 'Seguridad', 'Alimentos', 'Oficina', 'Limpieza', 'Otra']
export const GIROS = ['Comercio', 'Salud', 'Servicios', 'Alimentos', 'Industria', 'Educación', 'Otro']

// Validaciones compartidas por los formularios
export const soloDigitos = (texto) => String(texto).replace(/\D/g, '')
export const esCorreo = (texto) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(texto)
export const esTelefono = (texto) => soloDigitos(texto).length === 10
