import { useStartupStore } from '../../store/useStartupStore'

export default function ProyeccionGlobal() {
  const { startups } = useStartupStore()

  if (startups.length === 0) return null

  const metaTotal = startups.reduce((acc, s) => acc + (s.meta_ingresos_usd ?? 0), 0)

  // Agrupamos por moneda para mostrar metas locales
  const metasPorMoneda = startups.reduce<Record<string, number>>((acc, s) => {
    const key = s.moneda
    acc[key] = (acc[key] ?? 0) + s.meta_ingresos
    return acc
  }, {})

  const faseCount = startups.reduce<Record<string, number>>((acc, s) => {
    acc[s.fase] = (acc[s.fase] ?? 0) + 1
    return acc
  }, {})

  const avgHealth = Math.round(
    startups.reduce((acc, s) => acc + s.health_score, 0) / startups.length
  )

  const FASE_LABEL: Record<string, string> = {
    fundacion:         'Fundación',
    primeros_ingresos: 'Primeros ingresos',
    sistemas:          'Sistemas',
    escala:            'Escala',
  }

  return (
    <div style={styles.wrapper}>
      <h3 style={styles.title}>Proyección global</h3>

      <div style={styles.row}>
        {/* Meta de ingresos por moneda */}
        <div style={styles.block}>
          <span style={styles.blockLabel}>Meta mensual total</span>
          {Object.entries(metasPorMoneda).map(([moneda, total]) => (
            <div key={moneda} style={styles.metaLine}>
              <span style={styles.moneda}>{moneda}</span>
              <span style={styles.monto}>{total.toLocaleString()}</span>
            </div>
          ))}
          {Object.keys(metasPorMoneda).length > 1 && (
            <div style={styles.usdLine}>
              <span style={styles.usdLabel}>≈ USD {metaTotal.toLocaleString()}</span>
            </div>
          )}
        </div>

        {/* Health score promedio */}
        <div style={styles.block}>
          <span style={styles.blockLabel}>Health promedio</span>
          <span style={styles.bigNumber}>
            {avgHealth}
            <span style={styles.bigNumberSub}>/100</span>
          </span>
          <HealthBar value={avgHealth} />
        </div>

        {/* Distribución por fases */}
        <div style={styles.block}>
          <span style={styles.blockLabel}>Distribución por fase</span>
          <div style={styles.faseList}>
            {Object.entries(faseCount).map(([fase, count]) => (
              <div key={fase} style={styles.faseLine}>
                <span style={styles.faseLabel}>{FASE_LABEL[fase] ?? fase}</span>
                <span style={styles.faseCount}>{count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function HealthBar({ value }: { value: number }) {
  const color =
    value >= 70 ? 'var(--color-success)' :
    value >= 40 ? 'var(--color-warning)' :
    'var(--color-danger)'

  return (
    <div
      style={{
        height: '3px',
        backgroundColor: 'var(--color-bg-secondary)',
        border: '1px solid var(--color-border)',
        overflow: 'hidden',
        marginTop: '6px',
      }}
    >
      <div
        style={{
          height: '100%',
          width: `${value}%`,
          backgroundColor: color,
          transition: 'width 0.4s ease',
        }}
      />
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  wrapper: {
    border: '1px solid var(--color-border)',
    padding: '20px',
    backgroundColor: 'var(--color-bg)',
  },
  title: {
    fontFamily: 'var(--font-heading)',
    fontSize: '14px',
    fontWeight: 600,
    color: 'var(--color-text)',
    margin: '0 0 16px',
  },
  row: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
    gap: '1px',
    backgroundColor: 'var(--color-border)',
    border: '1px solid var(--color-border)',
  },
  block: {
    backgroundColor: 'var(--color-bg)',
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  blockLabel: {
    fontSize: '11px',
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    color: 'var(--color-text-muted)',
  },
  metaLine: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '8px',
  },
  moneda: {
    fontSize: '11px',
    color: 'var(--color-text-muted)',
    fontFamily: 'var(--font-mono)',
  },
  monto: {
    fontFamily: 'var(--font-mono)',
    fontSize: '18px',
    fontWeight: 500,
    color: 'var(--color-text)',
  },
  usdLine: {
    marginTop: '2px',
  },
  usdLabel: {
    fontFamily: 'var(--font-mono)',
    fontSize: '11px',
    color: 'var(--color-text-muted)',
  },
  bigNumber: {
    fontFamily: 'var(--font-mono)',
    fontSize: '28px',
    fontWeight: 500,
    color: 'var(--color-text)',
    lineHeight: 1,
  },
  bigNumberSub: {
    fontSize: '14px',
    color: 'var(--color-text-muted)',
  },
  faseList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  faseLine: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  faseLabel: {
    fontSize: '12px',
    color: 'var(--color-text-muted)',
  },
  faseCount: {
    fontFamily: 'var(--font-mono)',
    fontSize: '13px',
    fontWeight: 600,
    color: 'var(--color-text)',
  },
}
