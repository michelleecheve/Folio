// Placeholder — se completará con date-fns-tz en el paso de detección de timezone
export function formatDate(date: string | Date, locale = 'es'): string {
  return new Date(date).toLocaleDateString(locale === 'es' ? 'es-GT' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function isToday(date: string | Date): boolean {
  const d = new Date(date)
  const today = new Date()
  return (
    d.getFullYear() === today.getFullYear() &&
    d.getMonth() === today.getMonth() &&
    d.getDate() === today.getDate()
  )
}
