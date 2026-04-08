import type { TextareaHTMLAttributes } from 'react'

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
  helper?: string
}

export default function TextArea({ label, error, helper, id, style, ...props }: TextAreaProps) {
  const textareaId = id ?? label?.toLowerCase().replace(/\s+/g, '-')

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {label && (
        <label
          htmlFor={textareaId}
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
      <textarea
        id={textareaId}
        style={{
          minHeight: '96px',
          padding: '10px 12px',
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
          resize: 'vertical',
          lineHeight: '1.5',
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
