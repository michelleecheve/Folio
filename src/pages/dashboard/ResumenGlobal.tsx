import { useEffect, useState } from 'react'
import { Warning, CheckSquare, BookOpen, Sparkle } from '@phosphor-icons/react'
import { supabase } from '../../lib/supabase'
import { useStartupStore } from '../../store/useStartupStore'
import { useAuthStore } from '../../store/useAuthStore'

interface GlobalStats {
  ingresosDelMes: number
  moneda: string
  tareasPendientesHoy: number
  cursosEnProgreso: number
  alertasActivas: number
  afirmacionDelDia: string | null
}

export default function ResumenGlobal() {
  const { startups } = useStartupStore()
  const { profile } = useAuthStore()
  const [stats, setStats] = useState<GlobalStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!profile || startups.length === 0) {
      setLoading(false)
      return
    }

    async function fetchStats() {
      setLoading(true)

      const startupIds = startups.map((s) => s.id)
      const hoy = new Date().toISOString().split('T')[0]
      const primerDiaMes = new Date(new Date().getFullYear(), new Date().getMonth(), 1)
        .toISOString()
        .split('T')[0]

      // Ingresos del mes (suma de todos los startups)
      const { data: movimientos } = await supabase
        .from('movimientos')
        .select('monto, moneda')
        .in('startup_id', startupIds)
        .eq('tipo', 'ingreso')
        .gte('fecha', primerDiaMes)

      const ingresosDelMes = (movimientos ?? []).reduce((acc, m) => acc + (m.monto ?? 0), 0)
      const moneda = profile?.moneda ?? 'USD'

      // Tareas pendientes hoy
      const { count: tareasPendientes } = await supabase
        .from('tareas')
        .select('id', { count: 'exact', head: true })
        .in('startup_id', startupIds)
        .eq('fecha', hoy)
        .eq('completada', false)

      // Cursos en progreso (pertenecen al usuario, no al startup)
      const { count: cursosEnProgreso } = await supabase
        .from('cursos')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', profile!.id)
        .eq('estado', 'en_progreso')

      // Alertas: startups con health score < 40
      const alertasActivas = startups.filter((s) => s.health_score < 40).length

      // Afirmación del día (más reciente)
      const { data: afirmaciones } = await supabase
        .from('afirmaciones')
        .select('texto')
        .eq('user_id', profile!.id)
        .order('created_at', { ascending: false })
        .limit(1)

      const afirmacionDelDia = afirmaciones?.[0]?.texto ?? null

      setStats({
        ingresosDelMes,
        moneda,
        tareasPendientesHoy: tareasPendientes ?? 0,
        cursosEnProgreso: cursosEnProgreso ?? 0,
        alertasActivas,
        afirmacionDelDia,
      })
      setLoading(false)
    }

    fetchStats()
  }, [startups, profile])

  if (loading) {
    return <div style={styles.loading}>Calculando resumen…</div>
  }

  if (!stats) return null

  return (
    <div style={styles.wrapper}>
      {/* Fila de stats */}
      <div style={styles.statsGrid}>
        <StatBox
          label="Ingresos del mes"
          value={`${stats.moneda} ${stats.ingresosDelMes.toLocaleString()}`}
          accent
        />
        <StatBox
          label="Tareas pendientes hoy"
          value={stats.tareasPendientesHoy}
          icon={<CheckSquare size={14} weight="bold" />}
          highlight={stats.tareasPendientesHoy > 0}
        />
        <StatBox
          label="Cursos en progreso"
          value={stats.cursosEnProgreso}
          icon={<BookOpen size={14} />}
        />
        <StatBox
          label="Alertas activas"
          value={stats.alertasActivas}
          icon={<Warning size={14} weight="bold" />}
          highlight={stats.alertasActivas > 0}
          danger={stats.alertasActivas > 0}
        />
      </div>

      {/* Afirmación del día */}
      {stats.afirmacionDelDia && (
        <div style={styles.afirmacion}>
          <Sparkle size={14} style={{ flexShrink: 0, color: 'var(--color-text-muted)' }} />
          <span style={styles.afirmacionTexto}>"{stats.afirmacionDelDia}"</span>
        </div>
      )}

      {/* Alertas — startups con health score bajo */}
      {stats.alertasActivas > 0 && (
        <div style={styles.alertas}>
          <Warning size={14} color="var(--color-danger)" style={{ flexShrink: 0 }} />
          <span style={styles.alertaTexto}>
            {stats.alertasActivas === 1
              ? '1 startup necesita atención (health score &lt; 40)'
              : `${stats.alertasActivas} startups necesitan atención (health score < 40)`}
          </span>
        </div>
      )}
    </div>
  )
}

interface StatBoxProps {
  label: string
  value: string | number
  icon?: React.ReactNode
  accent?: boolean
  highlight?: boolean
  danger?: boolean
}

function StatBox({ label, value, icon, accent, danger }: StatBoxProps) {
  return (
    <div
      style={{
        ...styles.statBox,
        backgroundColor: accent ? 'var(--color-text)' : 'var(--color-bg)',
      }}
    >
      <div style={styles.statTop}>
        {icon && (
          <span
            style={{
              color: danger
                ? 'var(--color-danger)'
                : accent
                ? 'rgba(255,255,255,0.6)'
                : 'var(--color-text-muted)',
            }}
          >
            {icon}
          </span>
        )}
        <span
          style={{
            fontSize: '11px',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            color: accent ? 'rgba(255,255,255,0.6)' : 'var(--color-text-muted)',
          }}
        >
          {label}
        </span>
      </div>
      <span
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '22px',
          fontWeight: 500,
          color: danger
            ? 'var(--color-danger)'
            : accent
            ? '#fff'
            : 'var(--color-text)',
          lineHeight: 1,
        }}
      >
        {value}
      </span>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  wrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1px',
  },
  loading: {
    padding: '20px',
    color: 'var(--color-text-muted)',
    fontSize: '13px',
    border: '1px solid var(--color-border)',
  },
  statsGrid: {
    display: 'flex',
    gap: '1px',
    backgroundColor: 'var(--color-border)',
    border: '1px solid var(--color-border)',
  },
  statBox: {
    flex: 1,
    minWidth: 0,
    padding: '16px 20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  statTop: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  afirmacion: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '8px',
    padding: '12px 16px',
    backgroundColor: 'var(--color-bg-secondary)',
    border: '1px solid var(--color-border)',
    borderTop: 'none',
  },
  afirmacionTexto: {
    fontSize: '13px',
    color: 'var(--color-text-muted)',
    fontStyle: 'italic',
    lineHeight: 1.5,
  },
  alertas: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 16px',
    backgroundColor: 'rgba(229, 83, 75, 0.06)',
    border: '1px solid rgba(229, 83, 75, 0.2)',
    borderTop: 'none',
  },
  alertaTexto: {
    fontSize: '12px',
    color: 'var(--color-danger)',
    fontWeight: 500,
  },
}
