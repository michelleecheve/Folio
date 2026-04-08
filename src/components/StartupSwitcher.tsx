import { useState, useRef, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { CaretUpDown, Plus } from '@phosphor-icons/react'
import { useStartupStore } from '../store/useStartupStore'

// Módulos de startup — para mantener el módulo activo al cambiar startup
const STARTUP_MODULES = ['goals', 'tasks', 'finance', 'crm', 'inventory', 'marketing', 'team']

export default function StartupSwitcher() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const { startups, activeStartupId, setActiveStartup } = useStartupStore()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  const activeStartup = startups.find((s) => s.id === activeStartupId) ?? startups[0] ?? null

  // Cerrar dropdown al hacer click fuera
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleSwitch = (id: string) => {
    setActiveStartup(id)
    setOpen(false)

    // Detectar módulo actual y navegar al equivalente del nuevo startup
    const match = location.pathname.match(/\/startup\/[^/]+\/(\w+)/)
    const currentModule = match?.[1]
    if (currentModule && STARTUP_MODULES.includes(currentModule)) {
      navigate(`/startup/${id}/${currentModule}`, { replace: true })
    } else {
      navigate(`/startup/${id}/tasks`, { replace: true })
    }
  }

  if (startups.length === 0) {
    return (
      <button
        onClick={() => navigate('/dashboard')}
        style={styles.newBtn}
      >
        <Plus size={14} weight="bold" />
        <span>{t('nav.newStartup')}</span>
      </button>
    )
  }

  return (
    <div ref={ref} style={styles.wrapper}>
      <button
        onClick={() => setOpen((o) => !o)}
        style={styles.trigger}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span style={styles.triggerLeft}>
          {activeStartup?.emoji && (
            <span style={styles.emoji}>{activeStartup.emoji}</span>
          )}
          <span style={styles.nombre}>{activeStartup?.nombre ?? '—'}</span>
        </span>
        <CaretUpDown size={14} style={{ color: 'var(--color-text-muted)', flexShrink: 0 }} />
      </button>

      {open && (
        <div style={styles.dropdown} role="listbox">
          {startups.map((s) => (
            <button
              key={s.id}
              role="option"
              aria-selected={s.id === activeStartupId}
              onClick={() => handleSwitch(s.id)}
              style={{
                ...styles.option,
                backgroundColor: s.id === activeStartupId ? 'var(--color-bg-secondary)' : 'transparent',
              }}
            >
              {s.emoji && <span style={styles.emoji}>{s.emoji}</span>}
              <span style={styles.optionNombre}>{s.nombre}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  wrapper: {
    position: 'relative',
    margin: '0 12px 8px',
  },
  trigger: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '8px 10px',
    border: '1px solid var(--color-border)',
    backgroundColor: 'var(--color-bg)',
    cursor: 'pointer',
    fontFamily: 'var(--font-body)',
    fontSize: '13px',
    color: 'var(--color-text)',
    textAlign: 'left',
  },
  triggerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    overflow: 'hidden',
  },
  emoji: {
    fontSize: '16px',
    flexShrink: 0,
  },
  nombre: {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    fontWeight: 500,
  },
  dropdown: {
    position: 'absolute',
    top: 'calc(100% + 4px)',
    left: 0,
    right: 0,
    backgroundColor: 'var(--color-bg)',
    border: '1px solid var(--color-border)',
    zIndex: 50,
    display: 'flex',
    flexDirection: 'column',
  },
  option: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 10px',
    border: 'none',
    cursor: 'pointer',
    fontFamily: 'var(--font-body)',
    fontSize: '13px',
    color: 'var(--color-text)',
    textAlign: 'left',
    width: '100%',
  },
  optionNombre: {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  newBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    margin: '0 12px 8px',
    padding: '8px 10px',
    border: '1px dashed var(--color-border)',
    backgroundColor: 'transparent',
    cursor: 'pointer',
    fontFamily: 'var(--font-body)',
    fontSize: '13px',
    color: 'var(--color-text-muted)',
    width: 'calc(100% - 24px)',
  },
}
