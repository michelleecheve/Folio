import type { SelectHTMLAttributes } from 'react'
import { CaretDown } from '@phosphor-icons/react'

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
  helper?: string
  options: { value: string; label: string }[]
  placeholder?: string
}

export default function Select({
  label,
  error,
  helper,
  options,
  placeholder,
  id,
  style,
  ...props
}: SelectProps) {
  const selectId = id ?? label?.toLowerCase().replace(/\s+/g, '-')

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {label && (
        <label
          htmlFor={selectId}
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
      <div style={{ position: 'relative' }}>
        <select
          id={selectId}
          style={{
            height: '40px',
            padding: '0 36px 0 12px',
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
            appearance: 'none',
            cursor: 'pointer',
            ...style,
          }}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <CaretDown
          size={14}
          weight="regular"
          style={{
            position: 'absolute',
            right: '12px',
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--color-text-muted)',
            pointerEvents: 'none',
          }}
        />
      </div>
      {error && (
        <span style={{ fontSize: '12px', color: 'var(--color-danger)' }}>{error}</span>
      )}
      {helper && !error && (
        <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>{helper}</span>
      )}
    </div>
  )
}
