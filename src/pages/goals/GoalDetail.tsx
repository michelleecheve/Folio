import { useState } from 'react'
import { X, PencilSimple, Trash, ArrowUp, ArrowDown } from '@phosphor-icons/react'
import type { Goal } from '../../types/goal'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Input from '../../components/ui/Input'

interface GoalDetailProps {
  goal: Goal
  goals: Goal[]                             // todos para mostrar hijos
  onEdit: () => void
  onDelete: () => void
  onUpdateProgreso: (valorActual: number) => void
  onClose: () => void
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

function ProgressBar({ value }: { value: number }) {
  const color =
    value >= 100
      ? 'var(--color-success)'
      : value >= 60
        ? 'var(--color-text)'
        : value >= 30
          ? '#F5A623'
          : 'var(--color-danger)'

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
        <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontFamily: 'var(--font-body)' }}>
          Progreso
        </span>
        <span style={{ fontSize: '14px', fontFamily: 'var(--font-mono)', fontWeight: 600, color }}>
          {value}%
        </span>
      </div>
      <div style={{ height: '8px', backgroundColor: 'var(--color-border)', width: '100%' }}>
        <div
          style={{
            height: '100%',
            width: `${value}%`,
            backgroundColor: color,
            transition: 'width 0.3s ease',
          }}
        />
      </div>
    </div>
  )
}

export default function GoalDetail({
  goal,
  goals,
  onEdit,
  onDelete,
  onUpdateProgreso,
  onClose,
}: GoalDetailProps) {
  const [editingProgreso, setEditingProgreso] = useState(false)
  const [valorInput, setValorInput] = useState(String(goal.valor_actual))
  const [confirmDelete, setConfirmDelete] = useState(false)

  const hijos = goals.filter((g) => g.parent_id === goal.id)
  const padre = goals.find((g) => g.id === goal.parent_id)

  const handleGuardarProgreso = () => {
    const v = Number(valorInput)
    if (!isNaN(v) && v >= 0) {
      onUpdateProgreso(v)
      setEditingProgreso(false)
    }
  }

  const formatDate = (d: string | null) => {
    if (!d) return '—'
    return new Date(d).toLocaleDateString('es-GT', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  const diasRestantes = () => {
    if (!goal.fecha_meta) return null
    const hoy = new Date()
    const meta = new Date(goal.fecha_meta)
    const diff = Math.ceil((meta.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24))
    return diff
  }

  const dias = diasRestantes()

  return (
    /* Overlay */
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0,0,0,0.4)',
        zIndex: 200,
        display: 'flex',
        justifyContent: 'flex-end',
      }}
      onClick={onClose}
    >
      {/* Panel */}
      <div
        style={{
          width: '100%',
          maxWidth: '480px',
          height: '100%',
          backgroundColor: 'var(--color-bg)',
          borderLeft: '1px solid var(--color-border)',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: '20px 24px 16px',
            borderBottom: '1px solid var(--color-border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: '12px',
            position: 'sticky',
            top: 0,
            backgroundColor: 'var(--color-bg)',
            zIndex: 10,
          }}
        >
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <Badge variant={ESTADO_BADGE[goal.estado]}>
                {goal.estado.replace('_', ' ')}
              </Badge>
              <Badge variant="muted">{TIPO_LABEL[goal.tipo]}</Badge>
            </div>
            <h2
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: '20px',
                fontWeight: 600,
                color: 'var(--color-text)',
                margin: 0,
                lineHeight: 1.3,
              }}
            >
              {goal.titulo}
            </h2>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--color-text-muted)',
              padding: '4px',
              flexShrink: 0,
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px', flex: 1 }}>

          {/* Progreso */}
          <div>
            <ProgressBar value={goal.progreso} />
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginTop: '8px',
                fontSize: '13px',
                color: 'var(--color-text-muted)',
                fontFamily: 'var(--font-mono)',
              }}
            >
              <span>Actual: {goal.valor_actual} {goal.unidad}</span>
              <span>Meta: {goal.valor_meta} {goal.unidad}</span>
            </div>

            {!editingProgreso ? (
              <button
                onClick={() => setEditingProgreso(true)}
                style={{
                  marginTop: '10px',
                  fontSize: '12px',
                  color: 'var(--color-text-muted)',
                  textDecoration: 'underline',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: 0,
                  fontFamily: 'var(--font-body)',
                }}
              >
                Actualizar progreso
              </button>
            ) : (
              <div style={{ display: 'flex', gap: '8px', marginTop: '10px', alignItems: 'flex-end' }}>
                <Input
                  label={`Nuevo valor actual (${goal.unidad})`}
                  type="number"
                  min="0"
                  value={valorInput}
                  onChange={(e) => setValorInput(e.target.value)}
                  style={{ flex: 1 }}
                />
                <Button size="sm" onClick={handleGuardarProgreso}>
                  Guardar
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setEditingProgreso(false)}>
                  Cancelar
                </Button>
              </div>
            )}
          </div>

          {/* Fechas */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '16px',
              padding: '16px',
              backgroundColor: 'var(--color-bg-secondary)',
              border: '1px solid var(--color-border)',
            }}
          >
            <div>
              <p style={{ fontSize: '11px', color: 'var(--color-text-muted)', margin: '0 0 4px', textTransform: 'uppercase', letterSpacing: '0.04em', fontFamily: 'var(--font-body)' }}>
                Inicio
              </p>
              <p style={{ fontSize: '14px', color: 'var(--color-text)', margin: 0, fontFamily: 'var(--font-mono)' }}>
                {formatDate(goal.fecha_inicio)}
              </p>
            </div>
            <div>
              <p style={{ fontSize: '11px', color: 'var(--color-text-muted)', margin: '0 0 4px', textTransform: 'uppercase', letterSpacing: '0.04em', fontFamily: 'var(--font-body)' }}>
                Fecha límite
              </p>
              <p style={{ fontSize: '14px', color: 'var(--color-text)', margin: 0, fontFamily: 'var(--font-mono)' }}>
                {formatDate(goal.fecha_meta)}
              </p>
            </div>
            {dias !== null && (
              <div style={{ gridColumn: '1 / -1' }}>
                <p
                  style={{
                    fontSize: '13px',
                    margin: 0,
                    color: dias < 0 ? 'var(--color-danger)' : dias <= 7 ? '#F5A623' : 'var(--color-text-muted)',
                    fontFamily: 'var(--font-body)',
                  }}
                >
                  {dias < 0
                    ? `Venció hace ${Math.abs(dias)} días`
                    : dias === 0
                      ? 'Vence hoy'
                      : `${dias} días restantes`}
                </p>
              </div>
            )}
          </div>

          {/* Métrica */}
          <div>
            <p style={{ fontSize: '11px', color: 'var(--color-text-muted)', margin: '0 0 6px', textTransform: 'uppercase', letterSpacing: '0.04em', fontFamily: 'var(--font-body)' }}>
              Cómo se mide
            </p>
            <p style={{ fontSize: '14px', color: 'var(--color-text)', margin: 0 }}>
              {goal.metrica}
            </p>
          </div>

          {/* Por qué */}
          {goal.descripcion && (
            <div>
              <p style={{ fontSize: '11px', color: 'var(--color-text-muted)', margin: '0 0 6px', textTransform: 'uppercase', letterSpacing: '0.04em', fontFamily: 'var(--font-body)' }}>
                Por qué importa
              </p>
              <p style={{ fontSize: '14px', color: 'var(--color-text)', margin: 0, lineHeight: 1.6 }}>
                {goal.descripcion}
              </p>
            </div>
          )}

          {/* Meta padre */}
          {padre && (
            <div>
              <p style={{ fontSize: '11px', color: 'var(--color-text-muted)', margin: '0 0 6px', textTransform: 'uppercase', letterSpacing: '0.04em', fontFamily: 'var(--font-body)' }}>
                Parte de
              </p>
              <div
                style={{
                  padding: '10px 14px',
                  border: '1px solid var(--color-border)',
                  fontSize: '14px',
                  color: 'var(--color-text)',
                  backgroundColor: 'var(--color-bg-secondary)',
                }}
              >
                {padre.titulo}
              </div>
            </div>
          )}

          {/* Metas hijas */}
          {hijos.length > 0 && (
            <div>
              <p style={{ fontSize: '11px', color: 'var(--color-text-muted)', margin: '0 0 10px', textTransform: 'uppercase', letterSpacing: '0.04em', fontFamily: 'var(--font-body)' }}>
                Metas asociadas ({hijos.length})
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {hijos.map((h) => (
                  <div
                    key={h.id}
                    style={{
                      padding: '10px 14px',
                      border: '1px solid var(--color-border)',
                      backgroundColor: 'var(--color-bg-secondary)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <span style={{ fontSize: '13px', color: 'var(--color-text)' }}>{h.titulo}</span>
                    <span style={{ fontSize: '12px', fontFamily: 'var(--font-mono)', color: 'var(--color-text-muted)' }}>
                      {h.progreso}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div
          style={{
            padding: '16px 24px',
            borderTop: '1px solid var(--color-border)',
            display: 'flex',
            gap: '10px',
            justifyContent: 'space-between',
            position: 'sticky',
            bottom: 0,
            backgroundColor: 'var(--color-bg)',
          }}
        >
          {confirmDelete ? (
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flex: 1 }}>
              <span style={{ fontSize: '13px', color: 'var(--color-text-muted)', flex: 1 }}>
                ¿Eliminar esta meta?
              </span>
              <Button size="sm" variant="danger" onClick={onDelete}>
                Confirmar
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setConfirmDelete(false)}>
                No
              </Button>
            </div>
          ) : (
            <>
              <Button size="sm" variant="ghost" onClick={() => setConfirmDelete(true)}>
                <Trash size={14} /> Eliminar
              </Button>
              <Button size="sm" variant="secondary" onClick={onEdit}>
                <PencilSimple size={14} /> Editar
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
