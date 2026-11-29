// Campo con <label> visible, texto de ayuda y mensaje de error accesible.
// como = 'input' | 'textarea' | 'select'. El resto de props pasa directo al control.
export default function CampoFormulario({
  id,
  etiqueta,
  obligatorio = false,
  ayuda,
  error,
  como = 'input',
  opciones = [],
  textoVacio,
  ...props
}) {
  const describe = [ayuda && `${id}-ayuda`, error && `${id}-error`].filter(Boolean).join(' ') || undefined
  const comunes = {
    id,
    name: id,
    required: obligatorio,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describe,
    ...props,
  }

  return (
    <div className="campo-formulario">
      <label htmlFor={id}>
        {etiqueta}
        {obligatorio && <span className="obligatorio" aria-hidden="true"> *</span>}
      </label>

      {como === 'textarea' && <textarea rows="4" {...comunes} />}
      {como === 'select' && (
        <select {...comunes}>
          {textoVacio && <option value="">{textoVacio}</option>}
          {opciones.map((op) => {
            // cada opción puede ser un texto o un par [valor, texto]
            const [valor, texto] = Array.isArray(op) ? op : [op, op]
            return <option key={valor} value={valor}>{texto}</option>
          })}
        </select>
      )}
      {como === 'input' && <input {...comunes} />}

      {ayuda && <p className="campo-formulario__ayuda" id={`${id}-ayuda`}>{ayuda}</p>}
      {error && (
        <p className="campo-formulario__error" id={`${id}-error`}>
          <img className="icono" src="/img/iconos/alerta.svg" alt="" width="24" height="24" />
          {error}
        </p>
      )}
    </div>
  )
}
