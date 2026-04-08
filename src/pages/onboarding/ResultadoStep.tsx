import Button from '../../components/ui/Button'
import LoadingSpinner from '../../components/ui/LoadingSpinner'

interface RoadmapItem {
  semanas: string
  enfoque: string
  hito: string
}

interface Tarea {
  descripcion: string
  tipo: string
  tiempo_min: number
}

interface Plan {
  perfil_emprendedor: string
  meta_recalibrada: {
    monto: number
    moneda: string
    plazo_dias: number
    descripcion: string
  }
  startup_recomendado: {
    nombre: string
    emoji: string
    tipo: string
    descripcion: string
    por_que: string
  }
  roadmap_90_dias: RoadmapItem[]
  primeras_tareas: Tarea[]
  mensaje_maestro: string
}

interface Props {
  loading: boolean
  error: string | null
  plan: Record<string, unknown> | null
  onRetry: () => void
  onComenzar: () => void
}

const tipoIconos: Record<string, string> = {
  comercial: '📞',
  construccion: '🛠️',
  contenido: '📱',
  administracion: '📊',
  aprendizaje: '🧠',
  estudio: '📚',
}

export default function ResultadoStep({ loading, error, plan, onRetry, onComenzar }: Props) {
  // Estado de carga
  if (loading) {
    return (
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 24px',
        gap: '24px',
      }}>
        <div style={{
          width: '72px',
          height: '72px',
          backgroundColor: 'var(--color-bg-secondary)',
          border: '1px solid var(--color-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '32px',
        }}>
          🧠
        </div>
        <div style={{ textAlign: 'center' }}>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '22px', fontWeight: 700, color: 'var(--color-text)', margin: '0 0 8px' }}>
            El Maestro está analizando tu perfil...
          </h2>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: '14px', color: 'var(--color-text-muted)', margin: 0 }}>
            Esto puede tardar unos segundos.
          </p>
        </div>
        <LoadingSpinner size={24} />
      </div>
    )
  }

  // Error
  if (error) {
    return (
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 24px',
        gap: '20px',
        maxWidth: '420px',
        margin: '0 auto',
        width: '100%',
      }}>
        <div style={{ fontSize: '32px' }}>⚠️</div>
        <div style={{ textAlign: 'center' }}>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '20px', fontWeight: 700, color: 'var(--color-text)', margin: '0 0 8px' }}>
            No se pudo generar el plan
          </h2>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: '14px', color: 'var(--color-text-muted)', margin: 0 }}>
            {error}
          </p>
        </div>
        <Button variant="primary" onClick={onRetry}>
          Intentar de nuevo
        </Button>
      </div>
    )
  }

  if (!plan) return null

  const p = plan as unknown as Plan

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--color-border)', backgroundColor: 'var(--color-text)', color: '#fff' }}>
        <p style={{ fontFamily: 'var(--font-body)', fontSize: '11px', margin: '0 0 4px', opacity: 0.6, textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 500 }}>
          Tu plan personalizado
        </p>
        <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '24px', fontWeight: 700, margin: 0, lineHeight: 1.2 }}>
          {p.startup_recomendado?.emoji} {p.startup_recomendado?.nombre}
        </h1>
      </div>

      {/* Contenido scrollable */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '0 0 100px' }}>

        {/* Mensaje del Maestro */}
        {p.mensaje_maestro && (
          <Section title='El Maestro dice'>
            <div style={{
              padding: '16px',
              backgroundColor: 'var(--color-bg-secondary)',
              border: '1px solid var(--color-border)',
              borderLeft: '3px solid var(--color-text)',
            }}>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '14px', color: 'var(--color-text)', margin: 0, lineHeight: 1.6, fontStyle: 'italic' }}>
                "{p.mensaje_maestro}"
              </p>
            </div>
          </Section>
        )}

        {/* Perfil de emprendedor */}
        {p.perfil_emprendedor && (
          <Section title='Tu perfil de emprendedor'>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '14px', color: 'var(--color-text)', margin: 0, lineHeight: 1.6 }}>
              {p.perfil_emprendedor}
            </p>
          </Section>
        )}

        {/* Meta recalibrada */}
        {p.meta_recalibrada && (
          <Section title='Meta recalibrada'>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <Stat
                label="Meta mensual"
                value={`${p.meta_recalibrada.moneda} ${p.meta_recalibrada.monto.toLocaleString()}/mes`}
              />
              <Stat
                label="Plazo"
                value={`${p.meta_recalibrada.plazo_dias} días`}
              />
            </div>
            {p.meta_recalibrada.descripcion && (
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '13px', color: 'var(--color-text-muted)', margin: '12px 0 0', lineHeight: 1.5 }}>
                {p.meta_recalibrada.descripcion}
              </p>
            )}
          </Section>
        )}

        {/* Startup recomendado */}
        {p.startup_recomendado && (
          <Section title='Startup recomendado'>
            <div style={{ border: '1px solid var(--color-border)', padding: '16px' }}>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '13px', color: 'var(--color-text)', margin: '0 0 4px' }}>
                {p.startup_recomendado.descripcion}
              </p>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '12px', color: 'var(--color-text-muted)', margin: 0, lineHeight: 1.5 }}>
                {p.startup_recomendado.por_que}
              </p>
            </div>
          </Section>
        )}

        {/* Roadmap 90 días */}
        {Array.isArray(p.roadmap_90_dias) && p.roadmap_90_dias.length > 0 && (
          <Section title='Roadmap de 90 días'>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {p.roadmap_90_dias.map((item, i) => (
                <div key={i} style={{ display: 'flex', gap: '12px', borderBottom: i < p.roadmap_90_dias.length - 1 ? '1px solid var(--color-border)' : 'none', paddingBottom: i < p.roadmap_90_dias.length - 1 ? '12px' : '0' }}>
                  <div style={{
                    flexShrink: 0,
                    fontFamily: 'var(--font-mono)',
                    fontSize: '11px',
                    color: 'var(--color-text-muted)',
                    paddingTop: '2px',
                    width: '56px',
                  }}>
                    Sem {item.semanas}
                  </div>
                  <div>
                    <p style={{ fontFamily: 'var(--font-body)', fontSize: '13px', fontWeight: 500, color: 'var(--color-text)', margin: '0 0 2px' }}>
                      {item.enfoque}
                    </p>
                    <p style={{ fontFamily: 'var(--font-body)', fontSize: '12px', color: 'var(--color-text-muted)', margin: 0 }}>
                      → {item.hito}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Section>
        )}

        {/* Primeras 3 tareas */}
        {Array.isArray(p.primeras_tareas) && p.primeras_tareas.length > 0 && (
          <Section title='Tus primeras 3 tareas'>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {p.primeras_tareas.slice(0, 3).map((tarea, i) => (
                <div key={i} style={{
                  display: 'flex',
                  gap: '12px',
                  padding: '12px',
                  border: '1px solid var(--color-border)',
                  alignItems: 'flex-start',
                }}>
                  <span style={{ fontSize: '16px', flexShrink: 0 }}>
                    {tipoIconos[tarea.tipo] ?? '✅'}
                  </span>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontFamily: 'var(--font-body)', fontSize: '13px', color: 'var(--color-text)', margin: '0 0 4px', lineHeight: 1.4 }}>
                      {tarea.descripcion}
                    </p>
                    <span style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '11px',
                      color: 'var(--color-text-muted)',
                    }}>
                      {tarea.tiempo_min} min
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Section>
        )}
      </div>

      {/* CTA fijo al fondo */}
      <div style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        padding: '16px 24px',
        backgroundColor: 'var(--color-bg)',
        borderTop: '1px solid var(--color-border)',
      }}>
        <div style={{ maxWidth: '520px', margin: '0 auto' }}>
          <Button variant="primary" size="lg" fullWidth onClick={onComenzar}>
            ¡Comenzar mi aventura! →
          </Button>
        </div>
      </div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--color-border)', maxWidth: '520px', width: '100%', margin: '0 auto', boxSizing: 'border-box' }}>
      <h3 style={{
        fontFamily: 'var(--font-heading)',
        fontSize: '14px',
        fontWeight: 700,
        color: 'var(--color-text-muted)',
        margin: '0 0 12px',
        textTransform: 'uppercase',
        letterSpacing: '0.06em',
      }}>
        {title}
      </h3>
      {children}
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div style={{
      flex: '1 1 140px',
      padding: '12px 14px',
      border: '1px solid var(--color-border)',
      backgroundColor: 'var(--color-bg-secondary)',
    }}>
      <p style={{ fontFamily: 'var(--font-body)', fontSize: '11px', color: 'var(--color-text-muted)', margin: '0 0 4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        {label}
      </p>
      <p style={{ fontFamily: 'var(--font-mono)', fontSize: '16px', fontWeight: 700, color: 'var(--color-text)', margin: 0 }}>
        {value}
      </p>
    </div>
  )
}
