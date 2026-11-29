export default function Cargando({ texto = 'Cargando…' }) {
  return <p role="status" className="texto-secundario">{texto}</p>
}
