interface EmptyStateProps {
  icon?: React.ReactNode
  title: string
  description?: string
  action?: React.ReactNode
}

export default function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '64px 24px',
        gap: '16px',
        border: '1px dashed var(--color-border)',
        backgroundColor: 'var(--color-bg-secondary)',
        textAlign: 'center',
      }}
    >
      {icon && (
        <div style={{ color: 'var(--color-text-muted)', opacity: 0.6 }}>{icon}</div>
      )}
      <div>
        <p
          style={{
            fontSize: '15px',
            fontWeight: 500,
            color: 'var(--color-text)',
            margin: '0 0 6px',
            fontFamily: 'var(--font-body)',
          }}
        >
          {title}
        </p>
        {description && (
          <p
            style={{
              fontSize: '13px',
              color: 'var(--color-text-muted)',
              margin: 0,
              maxWidth: '320px',
            }}
          >
            {description}
          </p>
        )}
      </div>
      {action && <div>{action}</div>}
    </div>
  )
}
