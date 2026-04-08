import { X } from '@phosphor-icons/react'
import { useToastStore, type ToastVariant } from '../../store/useToastStore'

const variantStyles: Record<ToastVariant, { bg: string; color: string; border: string }> = {
  default: { bg: 'var(--color-text)',       color: '#fff',                    border: 'transparent' },
  success: { bg: '#edfaf3',                 color: 'var(--color-success)',    border: '#b2ead0' },
  warning: { bg: '#fef9ec',                 color: '#b07a10',                 border: '#fde68a' },
  danger:  { bg: '#fdf2f2',                 color: 'var(--color-danger)',     border: '#f5c6c4' },
}

export default function ToastContainer() {
  const { toasts, remove } = useToastStore()

  if (toasts.length === 0) return null

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        zIndex: 9999,
        maxWidth: '360px',
        width: '100%',
      }}
    >
      {toasts.map((toast) => {
        const s = variantStyles[toast.variant]
        return (
          <div
            key={toast.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              padding: '12px 16px',
              backgroundColor: s.bg,
              color: s.color,
              border: `1px solid ${s.border}`,
              fontSize: '13px',
              fontFamily: 'var(--font-body)',
              boxShadow: 'none',
            }}
          >
            <span style={{ flex: 1, lineHeight: '1.4' }}>{toast.message}</span>
            <button
              onClick={() => remove(toast.id)}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: 0,
                color: s.color,
                opacity: 0.6,
                display: 'flex',
                alignItems: 'center',
                flexShrink: 0,
              }}
            >
              <X size={14} />
            </button>
          </div>
        )
      })}
    </div>
  )
}
