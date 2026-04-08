import type { Startup } from '../../types/startup'

interface HealthScoreProps {
  startup: Startup
  showBreakdown?: boolean
}

const FACTORS = [
  { label: 'Tareas esta semana', weight: 25 },
  { label: 'Ingresos vs meta',   weight: 25 },
  { label: 'Leads activos CRM',  weight: 20 },
  { label: 'Streak activo',      weight: 15 },
  { label: 'Racha manifestación',weight: 10 },
  { label: 'Cursos en progreso', weight: 5  },
]

function scoreColor(score: number): string {
  if (score >= 70) return 'var(--color-success)'
  if (score >= 40) return 'var(--color-warning)'
  return 'var(--color-danger)'
}

export default function HealthScore({ startup, showBreakdown = false }: HealthScoreProps) {
  const color = scoreColor(startup.health_score)

  return (
    <div style={styles.wrapper}>
      {/* Score principal */}
      <div style={styles.scoreRow}>
        <span style={styles.label}>Health Score</span>
        <span style={{ ...styles.value, color }}>{startup.health_score}/100</span>
      </div>

      {/* Barra de progreso */}
      <div style={styles.bar}>
        <div
          style={{
            ...styles.fill,
            width: `${startup.health_score}%`,
            backgroundColor: color,
          }}
        />
      </div>

      {/* Breakdown por factores (opcional) */}
      {showBreakdown && (
        <div style={styles.breakdown}>
          {FACTORS.map((f) => (
            <div key={f.label} style={styles.factor}>
              <span style={styles.factorLabel}>{f.label}</span>
              <span style={styles.factorWeight}>{f.weight}%</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  wrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  scoreRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: '11px',
    fontWeight: 600,
    color: 'var(--color-text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
  },
  value: {
    fontFamily: 'var(--font-mono)',
    fontSize: '13px',
    fontWeight: 600,
  },
  bar: {
    height: '3px',
    backgroundColor: 'var(--color-bg-secondary)',
    border: '1px solid var(--color-border)',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    transition: 'width 0.4s ease',
  },
  breakdown: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    marginTop: '4px',
    padding: '8px',
    backgroundColor: 'var(--color-bg-secondary)',
    border: '1px solid var(--color-border)',
  },
  factor: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  factorLabel: {
    fontSize: '11px',
    color: 'var(--color-text-muted)',
  },
  factorWeight: {
    fontFamily: 'var(--font-mono)',
    fontSize: '11px',
    color: 'var(--color-text-muted)',
  },
}
