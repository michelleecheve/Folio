/** Returns initials from a full name (max 2 chars) */
export function getInitials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() ?? '')
    .join('')
}

/** Clamps a number between min and max */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

/** Returns a percentage string clamped 0–100 */
export function toPercent(value: number, total: number): string {
  if (total === 0) return '0%'
  return `${clamp(Math.round((value / total) * 100), 0, 100)}%`
}
