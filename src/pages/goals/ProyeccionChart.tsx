import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import type { Goal } from '../../types/goal'

interface ProyeccionChartProps {
  goals: Goal[]
}

function buildProyeccionData(goal: Goal) {
  if (!goal.fecha_inicio || !goal.fecha_meta) return []

  const inicio = new Date(goal.fecha_inicio)
  const fin = new Date(goal.fecha_meta)
  const hoy = new Date()

  const totalDias = Math.max(
    1,
    Math.ceil((fin.getTime() - inicio.getTime()) / (1000 * 60 * 60 * 24)),
  )

  const diasTranscurridos = Math.max(
    0,
    Math.ceil((hoy.getTime() - inicio.getTime()) / (1000 * 60 * 60 * 24)),
  )

  // Ritmo actual: progreso / días transcurridos
  const ritmoActual =
    diasTranscurridos > 0 ? goal.valor_actual / diasTranscurridos : 0

  const puntos: { label: string; necesario: number; actual: number | null }[] = []

  // Generar puntos cada 7 días (máximo 12 puntos)
  const intervalo = Math.max(1, Math.ceil(totalDias / 12))

  for (let dia = 0; dia <= totalDias; dia += intervalo) {
    const fecha = new Date(inicio.getTime() + dia * 24 * 60 * 60 * 1000)
    const label = fecha.toLocaleDateString('es-GT', { day: 'numeric', month: 'short' })

    // Ritmo necesario: lineal de 0 a valor_meta
    const necesario = Math.round((dia / totalDias) * goal.valor_meta * 10) / 10

    // Ritmo actual: solo hasta hoy
    const actual =
      dia <= diasTranscurridos ? Math.round(ritmoActual * dia * 10) / 10 : null

    puntos.push({ label, necesario, actual })
  }

  // Agregar punto fin si no está
  const last = puntos[puntos.length - 1]
  if (last && last.necesario !== goal.valor_meta) {
    puntos.push({
      label: fin.toLocaleDateString('es-GT', { day: 'numeric', month: 'short' }),
      necesario: goal.valor_meta,
      actual: diasTranscurridos >= totalDias ? goal.valor_actual : null,
    })
  }

  return puntos
}

export default function ProyeccionChart({ goals }: ProyeccionChartProps) {
  // Mostrar solo metas con fecha inicio y meta
  const goalsConFechas = goals.filter(
    (g) => g.fecha_inicio && g.fecha_meta && g.valor_meta > 0 && g.estado !== 'pausado',
  )

  if (goalsConFechas.length === 0) {
    return (
      <div
        style={{
          padding: '48px 24px',
          textAlign: 'center',
          border: '1px dashed var(--color-border)',
          backgroundColor: 'var(--color-bg-secondary)',
        }}
      >
        <p style={{ fontSize: '14px', color: 'var(--color-text-muted)', margin: 0 }}>
          Agrega fechas de inicio y límite a tus metas para ver la proyección de ritmo.
        </p>
      </div>
    )
  }

  // Mostrar la primera meta activa con más relevancia (grande primero, luego mensual)
  const goalPrincipal =
    goalsConFechas.find((g) => g.tipo === 'grande' && g.estado === 'activo') ??
    goalsConFechas.find((g) => g.estado === 'activo') ??
    goalsConFechas[0]

  const data = buildProyeccionData(goalPrincipal)

  const ritmoActualHoy =
    goalPrincipal.fecha_inicio
      ? (() => {
          const diasTranscurridos = Math.max(
            1,
            Math.ceil(
              (Date.now() - new Date(goalPrincipal.fecha_inicio).getTime()) /
                (1000 * 60 * 60 * 24),
            ),
          )
          return Math.round((goalPrincipal.valor_actual / diasTranscurridos) * 10) / 10
        })()
      : 0

  const totalDias =
    goalPrincipal.fecha_inicio && goalPrincipal.fecha_meta
      ? Math.max(
          1,
          Math.ceil(
            (new Date(goalPrincipal.fecha_meta).getTime() -
              new Date(goalPrincipal.fecha_inicio).getTime()) /
              (1000 * 60 * 60 * 24),
          ),
        )
      : 1

  const ritmoNecesario = Math.round((goalPrincipal.valor_meta / totalDias) * 10) / 10

  const alDiaActual = ritmoActualHoy >= ritmoNecesario

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Meta seleccionada */}
      <div
        style={{
          padding: '14px 16px',
          border: '1px solid var(--color-border)',
          backgroundColor: 'var(--color-bg-secondary)',
        }}
      >
        <p
          style={{
            fontSize: '11px',
            color: 'var(--color-text-muted)',
            margin: '0 0 4px',
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
            fontFamily: 'var(--font-body)',
          }}
        >
          Proyección activa
        </p>
        <p style={{ fontSize: '15px', fontWeight: 500, color: 'var(--color-text)', margin: 0 }}>
          {goalPrincipal.titulo}
        </p>
      </div>

      {/* KPIs de ritmo */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        <div
          style={{
            padding: '14px 16px',
            border: '1px solid var(--color-border)',
            backgroundColor: alDiaActual ? '#edfaf3' : '#fef9ec',
          }}
        >
          <p
            style={{
              fontSize: '11px',
              color: 'var(--color-text-muted)',
              margin: '0 0 4px',
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              fontFamily: 'var(--font-body)',
            }}
          >
            Ritmo actual
          </p>
          <p
            style={{
              fontSize: '20px',
              fontFamily: 'var(--font-mono)',
              fontWeight: 600,
              margin: 0,
              color: alDiaActual ? 'var(--color-success)' : '#b07a10',
            }}
          >
            {ritmoActualHoy} <span style={{ fontSize: '13px', fontWeight: 400 }}>{goalPrincipal.unidad}/día</span>
          </p>
        </div>
        <div
          style={{
            padding: '14px 16px',
            border: '1px solid var(--color-border)',
            backgroundColor: 'var(--color-bg-secondary)',
          }}
        >
          <p
            style={{
              fontSize: '11px',
              color: 'var(--color-text-muted)',
              margin: '0 0 4px',
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              fontFamily: 'var(--font-body)',
            }}
          >
            Ritmo necesario
          </p>
          <p
            style={{
              fontSize: '20px',
              fontFamily: 'var(--font-mono)',
              fontWeight: 600,
              margin: 0,
              color: 'var(--color-text)',
            }}
          >
            {ritmoNecesario} <span style={{ fontSize: '13px', fontWeight: 400 }}>{goalPrincipal.unidad}/día</span>
          </p>
        </div>
      </div>

      {/* Aviso de ritmo */}
      {!alDiaActual && (
        <div
          style={{
            padding: '12px 16px',
            border: '1px solid #fde68a',
            backgroundColor: '#fef9ec',
            fontSize: '13px',
            color: '#b07a10',
            fontFamily: 'var(--font-body)',
          }}
        >
          Tu ritmo actual está por debajo del necesario para alcanzar esta meta en fecha.
          Necesitas <strong>{(ritmoNecesario - ritmoActualHoy).toFixed(1)} {goalPrincipal.unidad}/día</strong> más.
        </div>
      )}

      {alDiaActual && (
        <div
          style={{
            padding: '12px 16px',
            border: '1px solid #b2ead0',
            backgroundColor: '#edfaf3',
            fontSize: '13px',
            color: 'var(--color-success)',
            fontFamily: 'var(--font-body)',
          }}
        >
          Vas al ritmo correcto. Sigue así y alcanzarás tu meta en fecha.
        </div>
      )}

      {/* Chart */}
      {data.length > 0 && (
        <div style={{ width: '100%', height: 260 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fontFamily: 'var(--font-mono)', fill: 'var(--color-text-muted)' }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fontFamily: 'var(--font-mono)', fill: 'var(--color-text-muted)' }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                contentStyle={{
                  fontFamily: 'var(--font-body)',
                  fontSize: '13px',
                  border: '1px solid var(--color-border)',
                  borderRadius: 0,
                  backgroundColor: 'var(--color-bg)',
                }}
                formatter={(value, name) => [
                  `${value} ${goalPrincipal.unidad}`,
                  name === 'necesario' ? 'Ritmo necesario' : 'Ritmo actual',
                ]}
              />
              <Legend
                formatter={(value) =>
                  value === 'necesario' ? 'Ritmo necesario' : 'Ritmo actual'
                }
                wrapperStyle={{ fontSize: '12px', fontFamily: 'var(--font-body)' }}
              />
              <Line
                type="linear"
                dataKey="necesario"
                stroke="var(--color-border)"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={false}
                connectNulls
              />
              <Line
                type="monotone"
                dataKey="actual"
                stroke="var(--color-text)"
                strokeWidth={2}
                dot={{ fill: 'var(--color-text)', r: 3 }}
                connectNulls={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Todas las metas con proyección */}
      {goalsConFechas.length > 1 && (
        <div style={{ marginTop: '4px' }}>
          <p
            style={{
              fontSize: '11px',
              color: 'var(--color-text-muted)',
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              fontFamily: 'var(--font-body)',
              marginBottom: '10px',
            }}
          >
            Todas las metas con fecha
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {goalsConFechas.map((g) => {
              const d = g.fecha_meta
                ? Math.ceil(
                    (new Date(g.fecha_meta).getTime() - Date.now()) / (1000 * 60 * 60 * 24),
                  )
                : null

              return (
                <div
                  key={g.id}
                  style={{
                    padding: '12px 14px',
                    border: '1px solid var(--color-border)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '12px',
                  }}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: '13px', fontWeight: 500, margin: 0, color: 'var(--color-text)' }}>
                      {g.titulo}
                    </p>
                    <p style={{ fontSize: '12px', margin: '2px 0 0', color: 'var(--color-text-muted)', fontFamily: 'var(--font-mono)' }}>
                      {g.valor_actual} / {g.valor_meta} {g.unidad}
                    </p>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <p style={{ fontSize: '15px', fontFamily: 'var(--font-mono)', fontWeight: 600, margin: 0, color: 'var(--color-text)' }}>
                      {g.progreso}%
                    </p>
                    {d !== null && (
                      <p
                        style={{
                          fontSize: '11px',
                          margin: '2px 0 0',
                          color: d < 0 ? 'var(--color-danger)' : d <= 7 ? '#F5A623' : 'var(--color-text-muted)',
                          fontFamily: 'var(--font-mono)',
                        }}
                      >
                        {d < 0 ? `Venció hace ${Math.abs(d)}d` : `${d}d restantes`}
                      </p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
