import { useNavigate } from 'react-router-dom'
import { Plus } from '@phosphor-icons/react'
import { useAuthStore } from '../../store/useAuthStore'
import { useStartupStore } from '../../store/useStartupStore'
import PageHeader from '../../components/ui/PageHeader'
import Stat from '../../components/ui/Stat'
import Button from '../../components/ui/Button'
import StartupList from './StartupList'
import ResumenGlobal from './ResumenGlobal'
import ProyeccionGlobal from './ProyeccionGlobal'

export default function DashboardPage() {
  const navigate = useNavigate()
  const { profile } = useAuthStore()
  const { startups } = useStartupStore()

  const nombre = profile?.nombre?.split(' ')[0] ?? 'Emprendedor'

  return (
    <div style={styles.page}>
      <PageHeader
        title={`Hola, ${nombre}`}
        subtitle="Tu portafolio de empresas de hoy"
        action={
          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate('/onboarding')}
          >
            <Plus size={14} weight="bold" />
            Nuevo startup
          </Button>
        }
      />

      {/* Stats globales del usuario */}
      <div style={styles.statsRow}>
        <Stat
          label="Streak tareas"
          value={profile ? `${profile.streak} días` : '—'}
          sublabel="consecutivos"
          accent
        />
        <Stat
          label="Manifestación"
          value={profile ? `${profile.racha_manifestacion} días` : '—'}
          sublabel="racha actual"
        />
        <Stat
          label="Créditos IA"
          value={profile ? `${profile.creditos_ia_usados}/${profile.creditos_ia_limite}` : '—'}
          sublabel="usados este mes"
        />
        <Stat
          label="Startups"
          value={startups.length}
          sublabel="activos"
        />
      </div>

      {/* Resumen global: ingresos, tareas, cursos, alertas */}
      <section style={styles.section}>
        <h2 style={styles.sectionTitle}>Resumen de hoy</h2>
        <ResumenGlobal />
      </section>

      {/* Lista de startups */}
      <section style={styles.section}>
        <h2 style={styles.sectionTitle}>Mis startups</h2>
        <StartupList />
      </section>

      {/* Proyección global */}
      {startups.length > 0 && (
        <section style={styles.section}>
          <ProyeccionGlobal />
        </section>
      )}
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    padding: '32px',
    maxWidth: '1200px',
  },
  statsRow: {
    display: 'flex',
    gap: '1px',
    marginBottom: '40px',
    backgroundColor: 'var(--color-border)',
    border: '1px solid var(--color-border)',
  },
  section: {
    marginBottom: '40px',
  },
  sectionTitle: {
    fontFamily: 'var(--font-heading)',
    fontSize: '16px',
    fontWeight: 600,
    color: 'var(--color-text)',
    margin: '0 0 16px',
  },
}
