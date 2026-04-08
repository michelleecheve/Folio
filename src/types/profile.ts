export interface Profile {
  id: string
  nombre: string
  edad: number | null
  pais: string | null
  pais_codigo: string | null
  timezone: string
  idioma: string
  moneda: string
  horario_trabajo: string | null
  horas_dia: number | null
  trabaja_fines_semana: boolean
  onboarding_completado: boolean
  streak: number
  racha_manifestacion: number
  ultima_manifestacion: string | null
  ultima_actividad: string | null
  plan: 'free' | 'pro' | 'ceo'
  creditos_ia_usados: number
  creditos_ia_limite: number
  creditos_ia_reset_fecha: string | null
  created_at: string
}
