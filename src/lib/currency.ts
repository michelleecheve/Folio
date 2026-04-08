// Placeholder — se implementará completamente en el paso de Multicurrency (dinero.js)
export const SUPPORTED_CURRENCIES = [
  'USD', 'MXN', 'EUR', 'COP', 'ARS', 'CLP', 'PEN', 'BRL',
  'CAD', 'GBP', 'CRC', 'GTQ', 'HNL', 'NIO', 'DOP', 'BOB', 'PYG', 'UYU',
] as const

export type SupportedCurrency = typeof SUPPORTED_CURRENCIES[number]

/** Basic formatter — will be replaced with dinero.js in step 14 */
export function formatCurrency(amount: number, currency: SupportedCurrency = 'USD'): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount)
}
