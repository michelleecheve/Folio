import { useNavigate } from 'react-router-dom'
import {
  Flag, CheckSquare, ChartLine, UsersThree,
  Package, Megaphone, Users,
} from '@phosphor-icons/react'
import { useStartupStore } from '../../store/useStartupStore'
import type { Startup } from '../../types/startup'
import Badge from '../../components/ui/Badge'
import EmptyState from '../../components/ui/EmptyState'
import Button from '../../components/ui/Button'
import HealthScore from './HealthScore'
import { Plus } from '@phosphor-icons/react'

const FASE_LABEL: Record<string, string> = {
  fundacion:        'Fundación',
  primeros_ingresos:'Primeros ingresos',
  sistemas:         'Sistemas',
  escala:           'Escala',
}

const FASE_VARIANT: Record<string, 'muted' | 'warning' | 'default' | 'success'> = {
  fundacion:         'muted',
  primeros_ingresos: 'warning',
  sistemas:          'default',
  escala:            'success',
}

const MODULE_LINKS = [
  { key: 'goals',     label: 'Goals',      icon: <Flag size={13} /> },
  { key: 'tasks',     label: 'Tareas',     icon: <CheckSquare size={13} /> },
  { key: 'finance',   label: 'Finanzas',   icon: <ChartLine size={13} /> },
  { key: 'crm',       label: 'CRM',        icon: <UsersThree size={13} /> },
  { key: 'inventory', label: 'Inventario', icon: <Package size={13} /> },
  { key: 'marketing', label: 'Marketing',  icon: <Megaphone size={13} /> },
  { key: 'team',      label: 'Equipo',     icon: <Users size={13} /> },
]

export default function StartupList() {
  const navigate = useNavigate()
  const { startups, isLoading } = useStartupStore()

  if (isLoading) {
    return (
      <div style={styles.loading}>Cargando startups…</div>
    )
  }

  if (startups.length === 0) {
    return (
      <EmptyState
        icon={<Plus size={32} />}
        title="No tienes startups aún"
        description="Completa el onboarding para que el Maestro te ayude a crear tu primer startup con un plan personalizado."
        action={
          <Button variant="primary" onClick={() => navigate('/onboarding')}>
            Comenzar onboarding
          </Button>
        }
      />
    )
  }

  return (
    <div style={styles.grid}>
      {startups.map((startup) => (
        <StartupCard key={startup.id} startup={startup} />
      ))}
    </div>
  )
}

function StartupCard({ startup }: { startup: Startup }) {
  const navigate = useNavigate()
  const { setActiveStartup } = useStartupStore()

  const handleModule = (mod: string) => {
    setActiveStartup(startup.id)
    navigate(`/startup/${startup.id}/${mod}`)
  }

  return (
    <div style={styles.card}>
      {/* Header */}
      <div style={styles.cardHeader}>
        <div style={styles.titleRow}>
          {startup.emoji && <span style={styles.emoji}>{startup.emoji}</span>}
          <h3 style={styles.title}>{startup.nombre}</h3>
        </div>
        <Badge variant={FASE_VARIANT[startup.fase] ?? 'default'}>
          {FASE_LABEL[startup.fase] ?? startup.fase}
        </Badge>
      </div>

      {/* Meta de ingresos */}
      {startup.meta_ingresos > 0 && (
        <div style={styles.meta}>
          <span style={styles.metaLabel}>Meta mensual</span>
          <span style={styles.metaValue}>
            {startup.moneda} {startup.meta_ingresos.toLocaleString()}
          </span>
        </div>
      )}

      {/* Health Score */}
      <HealthScore startup={startup} />

      {/* Módulos rápidos */}
      <div style={styles.modules}>
        {MODULE_LINKS.map((m) => (
          <button
            key={m.key}
            onClick={() => handleModule(m.key)}
            style={styles.moduleBtn}
          >
            <span style={{ color: 'var(--color-text-muted)' }}>{m.icon}</span>
            <span>{m.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  loading: {
    padding: '40px 0',
    color: 'var(--color-text-muted)',
    fontSize: '14px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '1px',
    backgroundColor: 'var(--color-border)',
    border: '1px solid var(--color-border)',
  },
  card: {
    backgroundColor: 'var(--color-bg)',
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  cardHeader: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: '8px',
  },
  titleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    minWidth: 0,
  },
  emoji: {
    fontSize: '18px',
    flexShrink: 0,
  },
  title: {
    fontFamily: 'var(--font-body)',
    fontSize: '15px',
    fontWeight: 600,
    color: 'var(--color-text)',
    margin: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  meta: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaLabel: {
    fontSize: '11px',
    color: 'var(--color-text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    fontWeight: 600,
  },
  metaValue: {
    fontFamily: 'var(--font-mono)',
    fontSize: '13px',
    color: 'var(--color-text)',
    fontWeight: 500,
  },
  modules: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '4px',
    marginTop: '4px',
  },
  moduleBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    padding: '4px 8px',
    border: '1px solid var(--color-border)',
    backgroundColor: 'var(--color-bg-secondary)',
    cursor: 'pointer',
    fontFamily: 'var(--font-body)',
    fontSize: '11px',
    color: 'var(--color-text)',
  },
}
