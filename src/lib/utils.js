// ============================================================
// UTILIDADES GLOBALES
// ============================================================

// Formatea números como moneda argentina: $1.234.567
export const formatMoney = (amount) => {
  if (amount === null || amount === undefined) return '$0'
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

// Formatea fechas en formato argentino: dd/mm/yyyy
export const formatDate = (date) => {
  if (!date) return '-'
  return new Intl.DateTimeFormat('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(date))
}

// Combina clases de Tailwind sin conflictos
export const cn = (...classes) => {
  return classes.filter(Boolean).join(' ')
}

// Trunca un texto largo y agrega '...' al final
export const truncate = (text, length = 30) => {
  if (!text) return ''
  return text.length > length ? text.slice(0, length) + '...' : text
}