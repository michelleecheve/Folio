import type { StartupFase } from '../../types/startup'
import type { Goal } from '../../types/goal'
import { CheckCircle, Circle, ArrowRight } from '@phosphor-icons/react'

interface RoadmapProps {
  fase: StartupFase
  goals: Goal[]
}

const FASES: { key: StartupFase; label: string; desc: string }[] = [
  {
    key: 'fundacion',
    label: 'Fundación',
    desc: 'Validar la idea, primeros clientes de prueba, estructura mínima',
  },
  {
    key: 'primeros_ingresos',
    label: 'Primeros Ingresos',
    desc: 'Cerrar ventas reales, flujo de caja positivo, proceso definido',
  },
  {
    key: 'sistemas',
    label: 'Sistemas',
    desc: 'Automatización, equipo, procesos escalables, marca consistente',
  },
  {
    key: 'escala',
    label: 'Escala',
    desc: 'Crecimiento sostenido, múltiples canales, delegación total',
  },
]

const FASE_ORDER: Record<StartupFase, number> = {
  fundacion: 0,
  primeros_ingresos: 1,
  sistemas: 2,
  escala: 3,
}

export default function Roadmap({ fase, goals }: RoadmapProps) {
  const currentIdx = FASE_ORDER[fase]

  const goalsCount = (faseKey: StartupFase) =>
    goals.filter((g) => g.tipo === 'grande').length > 0
      ? goals.filter((g) => g.tipo === 'grande').length
      : 0

  return (
    <div style={{ padding: '0' }}>
      {/* Mobile: vertical stack | Desktop: horizontal row */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '0',
        }}
        className="roadmap-container"
      >
        {FASES.map((f, idx) => {
          const isCompleted = idx < currentIdx
          const isCurrent = idx === currentIdx
          const isFuture = idx > currentIdx

          const color = isCompleted
            ? 'var(--color-success)'
            : isCurrent
              ? 'var(--color-text)'
              : 'var(--color-text-muted)'

          const bg = isCurrent
            ? 'var(--color-bg-secondary)'
            : 'var(--color-bg)'

          const borderLeft = isCurrent
            ? '3px solid var(--color-text)'
            : isCompleted
              ? '3px solid var(--color-success)'
              : '3px solid var(--color-border)'

          return (
            <div key={f.key} style={{ display: 'flex', alignItems: 'stretch' }}>
              {/* Step */}
              <div
                style={{
                  flex: 1,
                  borderLeft,
                  borderBottom: '1px solid var(--color-border)',
                  padding: '20px 20px 20px 24px',
                  backgroundColor: bg,
                  opacity: isFuture ? 0.5 : 1,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    marginBottom: '6px',
                  }}
                >
                  {isCompleted ? (
                    <CheckCircle size={18} weight="fill" color="var(--color-success)" />
                  ) : (
                    <Circle
                      size={18}
                      weight={isCurrent ? 'fill' : 'regular'}
                      color={color}
                    />
                  )}
                  <span
                    style={{
                      fontSize: '13px',
                      fontWeight: 600,
                      color,
                      fontFamily: 'var(--font-body)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                    }}
                  >
                    {f.label}
                  </span>
                  {isCurrent && (
                    <span
                      style={{
                        fontSize: '10px',
                        fontWeight: 600,
                        padding: '2px 7px',
                        backgroundColor: 'var(--color-text)',
                        color: '#fff',
                        fontFamily: 'var(--font-body)',
                        letterSpacing: '0.04em',
                      }}
                    >
                      ACTUAL
                    </span>
                  )}
                </div>
                <p
                  style={{
                    fontSize: '13px',
                    color: 'var(--color-text-muted)',
                    margin: '0 0 0 28px',
                    lineHeight: 1.5,
                  }}
                >
                  {f.desc}
                </p>
                {isCurrent && goals.length > 0 && (
                  <p
                    style={{
                      fontSize: '12px',
                      color: 'var(--color-text-muted)',
                      margin: '8px 0 0 28px',
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    {goals.filter((g) => g.estado === 'completado').length} /{' '}
                    {goals.length} metas completadas
                  </p>
                )}
              </div>

              {/* Arrow between steps (not after last) */}
              {idx < FASES.length - 1 && (
                <div
                  style={{
                    display: 'none', // hidden on mobile, shown via CSS below
                  }}
                />
              )}
            </div>
          )
        })}
      </div>

      {/* Progress bar total */}
      <div
        style={{
          marginTop: '20px',
          padding: '16px 20px',
          border: '1px solid var(--color-border)',
          backgroundColor: 'var(--color-bg-secondary)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '10px',
          }}
        >
          <span
            style={{
              fontSize: '12px',
              fontWeight: 600,
              color: 'var(--color-text)',
              fontFamily: 'var(--font-body)',
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
            }}
          >
            Progreso del roadmap
          </span>
          <span
            style={{
              fontSize: '13px',
              fontFamily: 'var(--font-mono)',
              color: 'var(--color-text)',
            }}
          >
            Fase {currentIdx + 1} / {FASES.length}
          </span>
        </div>
        <div
          style={{
            height: '6px',
            backgroundColor: 'var(--color-border)',
            width: '100%',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${((currentIdx + 1) / FASES.length) * 100}%`,
              backgroundColor: 'var(--color-text)',
              transition: 'width 0.3s ease',
            }}
          />
        </div>
      </div>
    </div>
  )
}
