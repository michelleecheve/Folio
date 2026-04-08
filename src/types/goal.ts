export type GoalTipo = 'grande' | 'mensual' | 'semanal'
export type GoalEstado = 'activo' | 'completado' | 'en_riesgo' | 'pausado'

export interface Goal {
  id: string
  user_id: string
  startup_id: string
  parent_id: string | null
  titulo: string
  descripcion: string | null   // el "por qué"
  tipo: GoalTipo
  metrica: string              // cómo se mide (ej. "clientes pagando")
  valor_meta: number           // target numérico
  valor_actual: number         // progreso actual
  unidad: string               // %, $, clientes, posts, etc.
  fecha_inicio: string | null  // ISO date
  fecha_meta: string | null    // ISO date
  progreso: number             // 0-100, calculado automáticamente
  estado: GoalEstado
  created_at: string
}
