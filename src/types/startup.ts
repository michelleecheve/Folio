export type StartupFase = 'fundacion' | 'primeros_ingresos' | 'sistemas' | 'escala'
export type StartupTipo = 'digital' | 'fisico'

export interface Startup {
  id: string
  user_id: string
  nombre: string
  emoji: string | null
  tipo: StartupTipo
  descripcion: string | null
  fase: StartupFase
  moneda: string
  meta_ingresos: number
  meta_ingresos_usd: number
  fecha_meta: string | null
  health_score: number
  activo: boolean
  created_at: string
}
