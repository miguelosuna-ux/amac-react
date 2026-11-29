// Ayudas para formularios accesibles
export function enfocarPrimerError(errores) {
  const primero = Object.keys(errores)[0]
  if (primero) document.getElementById(primero)?.focus()
}

// Traduce los errores de Supabase Auth a mensajes claros
export function mensajeRegistro(error) {
  const texto = error.message.toLowerCase()
  if (texto.includes('already registered') || texto.includes('already been registered')) {
    return 'Ya existe una cuenta con ese correo. Intenta iniciar sesión.'
  }
  if (texto.includes('password')) return 'La contraseña no es válida. Usa al menos 8 caracteres.'
  if (texto.includes('email')) return 'Revisa que el correo esté bien escrito.'
  return 'No pudimos crear la cuenta. Intenta de nuevo en un momento.'
}
