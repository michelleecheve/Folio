import type { Goal } from '../../types/goal'
import Badge from '../../components/ui/Badge'
import EmptyState from '../../components/ui/EmptyState'
import { Target } from '@phosphor-icons/react'

interface GoalsListProps {
  goals: Goal[]
  onSelectGoal: (goal: Goal) => void
}

const ESTADO_BADGE: Record<Goal['estado'], 'success' | 'warning' | 'danger' | 'muted' | 'default'> = {
  activo: 'default',
  completado: 'success',
  en_riesgo: 'danger',
  pausado: 'muted',
}

const TIPO_LABEL: Record<Goal['tipo'], string> = {
  grande: 'Meta grande',
  mensual: 'Mensual',
  semanal: 'Semanal',
}

function ProgressBar({ value, estado }: { value: number; estado: Goal['estado'] }) {
  const color =
    estado === 'completado'
      ? 'var(--color-success)'
      : estado === 'en_riesgo'
        ? 'var(--color-danger)'
        : value >= 60
          ? 'var(--color-text)'
          : '#F5A623'

  return (
    <div>
      <div
        style={{
          height: '4px',
          backgroundColor: 'var(--color-border)',
          width: '100%',
          marginBottom: '4px',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${value}%`,
            backgroundColor: color,
            transition: 'width 0.2s ease',
          }}
        />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', fontFamily: 'var(--font-mono)' }}>
          {value}%
        </span>
      </div>
    </div>
  )
}

function GoalRow({
  goal,
  indent = 0,
  onSelect,
}: {
  goal: Goal
  indent?: number
  onSelect: () => void
}) {
  const formatDate = (d: string | null) => {
    if (!d) return null
    return new Date(d).toLocaleDateString('es-GT', { day: 'numeric', month: 'short' })
  }

  const dias = () => {
    if (!goal.fecha_meta) return null
    const diff = Math.ceil(
      (new Date(goal.fecha_meta).getTime() - Date.now()) / (1000 * 60 * 60 * 24),
    )
    return diff
  }

  const d = dias()

  return (
    <div
      onClick={onSelect}
      style={{
        padding: '14px 16px',
        borderBottom: '1px solid var(--color-border)',
        cursor: 'pointer',
        marginLeft: indent > 0 ? `${indent * 20}px` : 0,
        borderLeft: indent > 0 ? '2px solid var(--color-border)' : 'none',
        backgroundColor: 'var(--color-bg)',
        transition: 'background-color 0.1s',
      }}
      onMouseEnter={(e) => {
        ;(e.currentTarget as HTMLDivElement).style.backgroundColor = 'var(--color-bg-secondary)'
      }}
      onMouseLeave={(e) => {
        ;(e.currentTarget as HTMLDivElement).style.backgroundColor = 'var(--color-bg)'
      }}
    >
      {/* Top row */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: '12px',
          marginBottom: '10px',
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
            <Badge variant="muted">{TIPO_LABEL[goal.tipo]}</Badge>
            <Badge variant={ESTADO_BADGE[goal.estado]}>
              {goal.estado.replace('_', ' ')}
            </Badge>
          </div>
          <p
            style={{
              fontSize: '14px',
              fontWeight: 500,
              color: 'var(--color-text)',
              margin: 0,
              fontFamily: 'var(--font-body)',
              lineHeight: 1.4,
            }}
          >
            {goal.titulo}
          </p>
          <p
            style={{
              fontSize: '12px',
              color: 'var(--color-text-muted)',
              margin: '3px 0 0',
              fontFamily: 'var(--font-body)',
            }}
          >
            {goal.valor_actual} / {goal.valor_meta} {goal.unidad}
            {goal.metrica ? ` · ${goal.metrica}` : ''}
          </p>
        </div>

        <div style={{ flexShrink: 0, textAlign: 'right' }}>
          {goal.fecha_meta && (
            <p
              style={{
                fontSize: '11px',
                margin: 0,
                fontFamily: 'var(--font-mono)',
                color:
                  d !== null && d < 0
                    ? 'var(--color-danger)'
                    : d !== null && d <= 7
                      ? '#F5A623'
                      : 'var(--color-text-muted)',
              }}
            >
              {d !== null && d < 0
                ? `Venció`
                : d === 0
                  ? 'Hoy'
                  : formatDate(goal.fecha_meta)}
            </p>
          )}
        </div>
      </div>

      {/* Progress bar */}
      <ProgressBar value={goal.progreso} estado={goal.estado} />
    </div>
  )
}

export default function GoalsList({ goals, onSelectGoal }: GoalsListProps) {
  if (goals.length === 0) {
    return (
      <EmptyState
        icon={<Target size={40} />}
        title="Sin metas todavía"
        description="Crea tu primera meta SMART para empezar a medir tu progreso."
      />
    )
  }

  // Separar por jerarquía
  const grandes = goals.filter((g) => g.tipo === 'grande' && !g.parent_id)
  const mensualesSinPadre = goals.filter((g) => g.tipo === 'mensual' && !g.parent_id)
  const semanalesSinPadre = goals.filter((g) => g.tipo === 'semanal' && !g.parent_id)

  const hijos = (parentId: string) => goals.filter((g) => g.parent_id === parentId)

  const renderGoal = (goal: Goal, indent = 0): React.ReactNode => {
    const children = hijos(goal.id)
    return (
      <div key={goal.id}>
        <GoalRow goal={goal} indent={indent} onSelect={() => onSelectGoal(goal)} />
        {children.map((child) => renderGoal(child, indent + 1))}
      </div>
    )
  }

  return (
    <div style={{ border: '1px solid var(--color-border)' }}>
      {/* Metas grandes */}
      {grandes.length > 0 && (
        <div>
          <div
            style={{
              padding: '8px 16px',
              backgroundColor: 'var(--color-bg-secondary)',
              borderBottom: '1px solid var(--color-border)',
            }}
          >
            <span
              style={{
                fontSize: '11px',
                fontWeight: 600,
                color: 'var(--color-text-muted)',
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                fontFamily: 'var(--font-body)',
              }}
            >
              Metas grandes
            </span>
          </div>
          {grandes.map((g) => renderGoal(g, 0))}
        </div>
      )}

      {/* Mensuales sin padre */}
      {mensualesSinPadre.length > 0 && (
        <div>
          <div
            style={{
              padding: '8px 16px',
              backgroundColor: 'var(--color-bg-secondary)',
              borderBottom: '1px solid var(--color-border)',
              borderTop: grandes.length > 0 ? '1px solid var(--color-border)' : 'none',
            }}
          >
            <span
              style={{
                fontSize: '11px',
                fontWeight: 600,
                color: 'var(--color-text-muted)',
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                fontFamily: 'var(--font-body)',
              }}
            >
              Mensuales
            </span>
          </div>
          {mensualesSinPadre.map((g) => renderGoal(g, 0))}
        </div>
      )}

      {/* Semanales sin padre */}
      {semanalesSinPadre.length > 0 && (
        <div>
          <div
            style={{
              padding: '8px 16px',
              backgroundColor: 'var(--color-bg-secondary)',
              borderBottom: '1px solid var(--color-border)',
              borderTop:
                grandes.length > 0 || mensualesSinPadre.length > 0
                  ? '1px solid var(--color-border)'
                  : 'none',
            }}
          >
            <span
              style={{
                fontSize: '11px',
                fontWeight: 600,
                color: 'var(--color-text-muted)',
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                fontFamily: 'var(--font-body)',
              }}
            >
              Semanales
            </span>
          </div>
          {semanalesSinPadre.map((g) => renderGoal(g, 0))}
        </div>
      )}
    </div>
  )
}
