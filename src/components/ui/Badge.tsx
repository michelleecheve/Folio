interface BadgeProps {
  children: React.ReactNode
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'muted'
}

const colors: Record<string, { bg: string; color: string; border: string }> = {
  default: { bg: 'var(--color-bg-secondary)', color: 'var(--color-text)',       border: 'var(--color-border)' },
  success: { bg: '#edfaf3',                   color: 'var(--color-success)',     border: '#b2ead0' },
  warning: { bg: '#fef9ec',                   color: '#b07a10',                  border: '#fde68a' },
  danger:  { bg: '#fdf2f2',                   color: 'var(--color-danger)',      border: '#f5c6c4' },
  muted:   { bg: 'transparent',               color: 'var(--color-text-muted)',  border: 'var(--color-border)' },
}

export default function Badge({ children, variant = 'default' }: BadgeProps) {
  const c = colors[variant]
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '2px 8px',
        fontSize: '11px',
        fontWeight: 500,
        fontFamily: 'var(--font-body)',
        backgroundColor: c.bg,
        color: c.color,
        border: `1px solid ${c.border}`,
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </span>
  )
}
