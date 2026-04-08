import type { InputHTMLAttributes } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  helper?: string
}

export default function Input({ label, error, helper, id, style, ...props }: InputProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-')

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {label && (
        <label
          htmlFor={inputId}
          style={{
            fontSize: '13px',
            fontWeight: 500,
            color: 'var(--color-text)',
            fontFamily: 'var(--font-body)',
          }}
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        style={{
          height: '40px',
          padding: '0 12px',
          border: error
            ? '1px solid var(--color-danger)'
            : '1px solid var(--color-border)',
          fontSize: '14px',
          fontFamily: 'var(--font-body)',
          color: 'var(--color-text)',
          backgroundColor: 'var(--color-bg)',
          outline: 'none',
          width: '100%',
          boxSizing: 'border-box',
          ...style,
        }}
        {...props}
      />
      {error && (
        <span style={{ fontSize: '12px', color: 'var(--color-danger)' }}>{error}</span>
      )}
      {helper && !error && (
        <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>{helper}</span>
      )}
    </div>
  )
}
