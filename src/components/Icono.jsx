// Ícono decorativo (SVG en /public/img/iconos). alt="" porque el texto de al lado ya lo explica.
export default function Icono({ nombre, grande = false }) {
  return (
    <img
      className={grande ? 'icono icono--grande' : 'icono'}
      src={`/img/iconos/${nombre}.svg`}
      alt=""
      width="24"
      height="24"
    />
  )
}
