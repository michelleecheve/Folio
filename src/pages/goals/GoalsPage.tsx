import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Plus, MapTrifold, ListChecks, ChartLineUp } from '@phosphor-icons/react'
import { useGoalStore } from '../../store/useGoalStore'
import { useStartupStore } from '../../store/useStartupStore'
import { useAuthStore } from '../../store/useAuthStore'
import { useToastStore } from '../../store/useToastStore'
import type { Goal } from '../../types/goal'
import PageHeader from '../../components/ui/PageHeader'
import Button from '../../components/ui/Button'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import Roadmap from './Roadmap'
import GoalsList from './GoalsList'
import GoalDetail from './GoalDetail'
import GoalForm from './GoalForm'
import ProyeccionChart from './ProyeccionChart'

type Tab = 'roadmap' | 'metas' | 'proyeccion'

const TABS: { key: Tab; label: string; icon: React.ReactNode }[] = [
  { key: 'roadmap', label: 'Roadmap', icon: <MapTrifold size={15} /> },
  { key: 'metas', label: 'Metas', icon: <ListChecks size={15} /> },
  { key: 'proyeccion', label: 'Proyección', icon: <ChartLineUp size={15} /> },
]

export default function GoalsPage() {
  const { startupId } = useParams<{ startupId: string }>()
  const { goals, isLoading, loadGoals, createGoal, updateGoal, updateProgreso, deleteGoal } =
    useGoalStore()
  const { startups } = useStartupStore()
  const { profile } = useAuthStore()
  const { show: showToast } = useToastStore()

  const [activeTab, setActiveTab] = useState<Tab>('roadmap')
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null)

  const startup = startups.find((s) => s.id === startupId)

  useEffect(() => {
    if (startupId) loadGoals(startupId)
  }, [startupId])

  // Cerrar panel de detalle si cambia el startup
  useEffect(() => {
    setSelectedGoal(null)
    setShowForm(false)
    setEditingGoal(null)
  }, [startupId])

  const handleCreate = async (data: Omit<Goal, 'id' | 'created_at' | 'progreso'>) => {
    const created = await createGoal(data)
    if (created) {
      showToast('Meta creada', 'success')
      setShowForm(false)
      setActiveTab('metas')
    } else {
      showToast('Error al crear la meta', 'danger')
    }
  }

  const handleUpdate = async (data: Omit<Goal, 'id' | 'created_at' | 'progreso'>) => {
    if (!editingGoal) return
    await updateGoal(editingGoal.id, data)
    showToast('Meta actualizada', 'success')
    setEditingGoal(null)
    setSelectedGoal(null)
  }

  const handleDelete = async () => {
    if (!selectedGoal) return
    await deleteGoal(selectedGoal.id)
    showToast('Meta eliminada', 'success')
    setSelectedGoal(null)
  }

  const handleUpdateProgreso = async (valorActual: number) => {
    if (!selectedGoal) return
    await updateProgreso(selectedGoal.id, valorActual)
    // Sync selectedGoal con el store actualizado
    const updated = useGoalStore.getState().goals.find((g) => g.id === selectedGoal.id)
    if (updated) setSelectedGoal(updated)
    showToast('Progreso actualizado', 'success')
  }

  if (!startup) {
    return (
      <div style={{ padding: '40px 24px', textAlign: 'center', color: 'var(--color-text-muted)' }}>
        Startup no encontrado
      </div>
    )
  }

  const userId = profile?.id ?? ''

  return (
    <div style={{ padding: '32px 24px', maxWidth: '860px' }}>
      <PageHeader
        title={`${startup.emoji ?? ''} Goals`.trim()}
        subtitle={startup.nombre}
        action={
          !showForm && !editingGoal ? (
            <Button
              size="sm"
              onClick={() => {
                setShowForm(true)
                setActiveTab('metas')
              }}
            >
              <Plus size={14} weight="bold" /> Nueva meta
            </Button>
          ) : undefined
        }
      />

      {/* Tabs */}
      <div
        style={{
          display: 'flex',
          borderBottom: '1px solid var(--color-border)',
          marginBottom: '28px',
          gap: '0',
        }}
      >
        {TABS.map((tab) => {
          const active = activeTab === tab.key
          return (
            <button
              key={tab.key}
              onClick={() => {
                setActiveTab(tab.key)
                if (tab.key !== 'metas') {
                  setShowForm(false)
                  setEditingGoal(null)
                }
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '10px 18px',
                border: 'none',
                borderBottom: active ? '2px solid var(--color-text)' : '2px solid transparent',
                background: 'none',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: active ? 600 : 400,
                color: active ? 'var(--color-text)' : 'var(--color-text-muted)',
                fontFamily: 'var(--font-body)',
                transition: 'color 0.1s',
                marginBottom: '-1px',
              }}
            >
              {tab.icon}
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Loading */}
      {isLoading && (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '48px' }}>
          <LoadingSpinner />
        </div>
      )}

      {!isLoading && (
        <>
          {/* TAB: ROADMAP */}
          {activeTab === 'roadmap' && (
            <Roadmap fase={startup.fase} goals={goals} />
          )}

          {/* TAB: METAS */}
          {activeTab === 'metas' && (
            <div>
              {/* Inline form (create o edit) */}
              {(showForm || editingGoal) && (
                <div
                  style={{
                    padding: '24px',
                    border: '1px solid var(--color-border)',
                    backgroundColor: 'var(--color-bg-secondary)',
                    marginBottom: '24px',
                  }}
                >
                  <h3
                    style={{
                      fontFamily: 'var(--font-heading)',
                      fontSize: '17px',
                      fontWeight: 600,
                      margin: '0 0 20px',
                      color: 'var(--color-text)',
                    }}
                  >
                    {editingGoal ? 'Editar meta' : 'Nueva meta SMART'}
                  </h3>
                  <GoalForm
                    startupId={startupId!}
                    userId={userId}
                    moneda={startup.moneda}
                    goals={goals}
                    initial={editingGoal ?? undefined}
                    onSubmit={editingGoal ? handleUpdate : handleCreate}
                    onCancel={() => {
                      setShowForm(false)
                      setEditingGoal(null)
                    }}
                  />
                </div>
              )}

              <GoalsList
                goals={goals}
                onSelectGoal={(g) => {
                  setSelectedGoal(g)
                  setShowForm(false)
                  setEditingGoal(null)
                }}
              />
            </div>
          )}

          {/* TAB: PROYECCIÓN */}
          {activeTab === 'proyeccion' && (
            <ProyeccionChart goals={goals} />
          )}
        </>
      )}

      {/* Panel de detalle (slide-in) */}
      {selectedGoal && !editingGoal && (
        <GoalDetail
          goal={selectedGoal}
          goals={goals}
          onEdit={() => {
            setEditingGoal(selectedGoal)
            setSelectedGoal(null)
            setActiveTab('metas')
          }}
          onDelete={handleDelete}
          onUpdateProgreso={handleUpdateProgreso}
          onClose={() => setSelectedGoal(null)}
        />
      )}
    </div>
  )
}
