// Componente de badge/etiqueta para mostrar estados
// Recibe un color semántico y muestra el texto con el estilo correspondiente

export default function Badge({ label, color = 'blue' }) {
  const styles = {
    blue:   { background: '#E6F1FB', color: '#0C447C' },
    green:  { background: '#EAF3DE', color: '#27500A' },
    amber:  { background: '#FAEEDA', color: '#633806' },
    red:    { background: '#FCEBEB', color: '#791F1F' },
    gray:   { background: '#F1EFE8', color: '#444441' },
    purple: { background: '#EEEDFE', color: '#3C3489' },
  }

  const style = styles[color] || styles.blue

  return (
    <span
      className="text-xs font-medium px-2 py-1 rounded-full whitespace-nowrap"
      style={style}
    >
      {label}
    </span>
  )
}