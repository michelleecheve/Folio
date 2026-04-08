// Monedas soportadas por la app
export const MONEDAS_SOPORTADAS = [
  'USD', 'MXN', 'EUR', 'COP', 'ARS', 'CLP', 'PEN', 'BRL',
  'CAD', 'GBP', 'CRC', 'GTQ', 'HNL', 'NIO', 'DOP', 'BOB', 'PYG', 'UYU',
]

// Timezone → { pais, moneda }
const TIMEZONE_MAP: Record<string, { pais: string; moneda: string }> = {
  'America/Guatemala':               { pais: 'GT', moneda: 'GTQ' },
  'America/Mexico_City':             { pais: 'MX', moneda: 'MXN' },
  'America/Monterrey':               { pais: 'MX', moneda: 'MXN' },
  'America/Merida':                  { pais: 'MX', moneda: 'MXN' },
  'America/Cancun':                  { pais: 'MX', moneda: 'MXN' },
  'America/Bogota':                  { pais: 'CO', moneda: 'COP' },
  'America/Argentina/Buenos_Aires':  { pais: 'AR', moneda: 'ARS' },
  'America/Argentina/Cordoba':       { pais: 'AR', moneda: 'ARS' },
  'America/Santiago':                { pais: 'CL', moneda: 'CLP' },
  'America/Lima':                    { pais: 'PE', moneda: 'PEN' },
  'America/Sao_Paulo':               { pais: 'BR', moneda: 'BRL' },
  'America/Manaus':                  { pais: 'BR', moneda: 'BRL' },
  'America/Costa_Rica':              { pais: 'CR', moneda: 'CRC' },
  'America/Tegucigalpa':             { pais: 'HN', moneda: 'HNL' },
  'America/Managua':                 { pais: 'NI', moneda: 'NIO' },
  'America/Santo_Domingo':           { pais: 'DO', moneda: 'DOP' },
  'America/La_Paz':                  { pais: 'BO', moneda: 'BOB' },
  'America/Asuncion':                { pais: 'PY', moneda: 'PYG' },
  'America/Montevideo':              { pais: 'UY', moneda: 'UYU' },
  'America/Panama':                  { pais: 'PA', moneda: 'USD' },
  'America/El_Salvador':             { pais: 'SV', moneda: 'USD' },
  'America/Caracas':                 { pais: 'VE', moneda: 'USD' },
  'America/Guayaquil':               { pais: 'EC', moneda: 'USD' },
  'America/New_York':                { pais: 'US', moneda: 'USD' },
  'America/Chicago':                 { pais: 'US', moneda: 'USD' },
  'America/Denver':                  { pais: 'US', moneda: 'USD' },
  'America/Los_Angeles':             { pais: 'US', moneda: 'USD' },
  'America/Toronto':                 { pais: 'CA', moneda: 'CAD' },
  'America/Vancouver':               { pais: 'CA', moneda: 'CAD' },
  'Europe/London':                   { pais: 'GB', moneda: 'GBP' },
  'Europe/Madrid':                   { pais: 'ES', moneda: 'EUR' },
  'Europe/Paris':                    { pais: 'FR', moneda: 'EUR' },
  'Europe/Berlin':                   { pais: 'DE', moneda: 'EUR' },
  'Europe/Rome':                     { pais: 'IT', moneda: 'EUR' },
}

export interface LocaleDetectado {
  timezone: string
  idioma: 'es' | 'en'
  pais: string
  moneda: string
}

export function detectarLocale(): LocaleDetectado {
  // Timezone del navegador
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone

  // Idioma: solo 'es' o 'en', default 'es'
  const langRaw = navigator.language?.split('-')[0]?.toLowerCase()
  const idioma: 'es' | 'en' = langRaw === 'en' ? 'en' : 'es'

  // País y moneda desde el mapa de timezones
  const match = TIMEZONE_MAP[timezone]

  // Si no está en el mapa, intentar deducir por prefijo de timezone
  let pais = match?.pais ?? ''
  let moneda = match?.moneda ?? 'USD'

  if (!match) {
    if (timezone.startsWith('Europe/')) moneda = 'EUR'
    else if (timezone.startsWith('America/')) moneda = 'USD'
  }

  return { timezone, idioma, pais, moneda }
}
