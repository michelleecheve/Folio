interface StatProps {
  label: string
  value: string | number
  sublabel?: string
  accent?: boolean
}

export default function Stat({ label, value, sublabel, accent = false }: StatProps) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '4px',
        padding: '20px',
        border: '1px solid var(--color-border)',
        backgroundColor: accent ? 'var(--color-text)' : 'var(--color-bg)',
        flex: 1,
        minWidth: 0,
      }}
    >
      <span
        style={{
          fontSize: '11px',
          fontWeight: 600,
          color: accent ? 'rgba(255,255,255,0.6)' : 'var(--color-text-muted)',
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '24px',
          fontWeight: 500,
          color: accent ? '#fff' : 'var(--color-text)',
          lineHeight: 1,
        }}
      >
        {value}
      </span>
      {sublabel && (
        <span
          style={{
            fontSize: '12px',
            color: accent ? 'rgba(255,255,255,0.5)' : 'var(--color-text-muted)',
          }}
        >
          {sublabel}
        </span>
      )}
    </div>
  )
}
