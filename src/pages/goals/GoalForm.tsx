import { useState } from 'react'
import type { Goal, GoalTipo } from '../../types/goal'
import Input from '../../components/ui/Input'
import TextArea from '../../components/ui/TextArea'
import Select from '../../components/ui/Select'
import Button from '../../components/ui/Button'

interface GoalFormProps {
  startupId: string
  userId: string
  moneda: string
  goals: Goal[]
  initial?: Partial<Goal>
  onSubmit: (data: Omit<Goal, 'id' | 'created_at' | 'progreso'>) => Promise<void>
  onCancel: () => void
}

const TIPO_OPTIONS = [
  { value: 'grande', label: 'Meta grande (anual o de fase)' },
  { value: 'mensual', label: 'Meta mensual' },
  { value: 'semanal', label: 'Meta semanal' },
]

const UNIDAD_OPTIONS = [
  { value: '%', label: '% (porcentaje)' },
  { value: 'clientes', label: 'Clientes' },
  { value: 'ventas', label: 'Ventas' },
  { value: 'posts', label: 'Posts' },
  { value: 'leads', label: 'Leads' },
  { value: 'horas', label: 'Horas' },
  { value: '$', label: '$ (monto en dinero)' },
  { value: 'otro', label: 'Otro' },
]

const ESTADO_OPTIONS = [
  { value: 'activo', label: 'Activo' },
  { value: 'pausado', label: 'Pausado' },
  { value: 'en_riesgo', label: 'En riesgo' },
  { value: 'completado', label: 'Completado' },
]

export default function GoalForm({
  startupId,
  userId,
  goals,
  initial,
  onSubmit,
  onCancel,
}: GoalFormProps) {
  const [titulo, setTitulo] = useState(initial?.titulo ?? '')
  const [descripcion, setDescripcion] = useState(initial?.descripcion ?? '')
  const [tipo, setTipo] = useState<GoalTipo>(initial?.tipo ?? 'grande')
  const [metrica, setMetrica] = useState(initial?.metrica ?? '')
  const [valorMeta, setValorMeta] = useState(String(initial?.valor_meta ?? ''))
  const [valorActual, setValorActual] = useState(String(initial?.valor_actual ?? '0'))
  const [unidad, setUnidad] = useState(initial?.unidad ?? '%')
  const [fechaInicio, setFechaInicio] = useState(initial?.fecha_inicio?.slice(0, 10) ?? '')
  const [fechaMeta, setFechaMeta] = useState(initial?.fecha_meta?.slice(0, 10) ?? '')
  const [parentId, setParentId] = useState(initial?.parent_id ?? '')
  const [estado, setEstado] = useState<Goal['estado']>(initial?.estado ?? 'activo')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Solo metas grandes pueden ser padres de las mensuales, y mensuales de semanales
  const parentOptions = goals
    .filter((g) => {
      if (tipo === 'mensual') return g.tipo === 'grande'
      if (tipo === 'semanal') return g.tipo === 'mensual' || g.tipo === 'grande'
      return false
    })
    .map((g) => ({ value: g.id, label: g.titulo }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!titulo.trim()) return setError('El título es requerido.')
    if (!metrica.trim()) return setError('La métrica es requerida.')
    if (!valorMeta || isNaN(Number(valorMeta)) || Number(valorMeta) <= 0)
      return setError('El valor meta debe ser mayor que 0.')

    setError('')
    setLoading(true)

    await onSubmit({
      user_id: userId,
      startup_id: startupId,
      parent_id: parentId || null,
      titulo: titulo.trim(),
      descripcion: descripcion.trim() || null,
      tipo,
      metrica: metrica.trim(),
      valor_meta: Number(valorMeta),
      valor_actual: Number(valorActual) || 0,
      unidad,
      fecha_inicio: fechaInicio || null,
      fecha_meta: fechaMeta || null,
      estado,
    })

    setLoading(false)
  }

  return (
    <form onSubmit={handleSubmit}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

        <Input
          label="¿Qué quiero lograr? *"
          placeholder="ej. Cerrar 10 clientes pagando este mes"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
        />

        <TextArea
          label="¿Por qué es importante? (opcional)"
          placeholder="El 'por qué' te mantiene motivado cuando es difícil"
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
          style={{ minHeight: '72px' }}
        />

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <Select
            label="Tipo de meta *"
            options={TIPO_OPTIONS}
            value={tipo}
            onChange={(e) => {
              setTipo(e.target.value as GoalTipo)
              setParentId('')
            }}
          />
          <Select
            label="Estado"
            options={ESTADO_OPTIONS}
            value={estado}
            onChange={(e) => setEstado(e.target.value as Goal['estado'])}
          />
        </div>

        {parentOptions.length > 0 && (
          <Select
            label="Meta padre (opcional)"
            options={parentOptions}
            placeholder="Sin meta padre"
            value={parentId}
            onChange={(e) => setParentId(e.target.value)}
          />
        )}

        <Input
          label="¿Cómo se mide? (métrica) *"
          placeholder="ej. clientes pagando, ventas cerradas, posts publicados"
          value={metrica}
          onChange={(e) => setMetrica(e.target.value)}
        />

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
          <Input
            label="Valor actual"
            type="number"
            min="0"
            value={valorActual}
            onChange={(e) => setValorActual(e.target.value)}
          />
          <Input
            label="Valor meta *"
            type="number"
            min="1"
            value={valorMeta}
            onChange={(e) => setValorMeta(e.target.value)}
          />
          <Select
            label="Unidad"
            options={UNIDAD_OPTIONS}
            value={unidad}
            onChange={(e) => setUnidad(e.target.value)}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <Input
            label="Fecha de inicio"
            type="date"
            value={fechaInicio}
            onChange={(e) => setFechaInicio(e.target.value)}
          />
          <Input
            label="Fecha límite"
            type="date"
            value={fechaMeta}
            onChange={(e) => setFechaMeta(e.target.value)}
          />
        </div>

        {error && (
          <p style={{ fontSize: '13px', color: 'var(--color-danger)', margin: 0 }}>{error}</p>
        )}

        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
          <Button variant="secondary" type="button" onClick={onCancel}>
            Cancelar
          </Button>
          <Button type="submit" loading={loading}>
            {initial?.id ? 'Guardar cambios' : 'Crear meta'}
          </Button>
        </div>
      </div>
    </form>
  )
}
