import { create } from 'zustand'
import { supabase } from '../lib/supabase'
import type { Goal } from '../types/goal'

interface GoalState {
  goals: Goal[]
  isLoading: boolean
  loadGoals: (startupId: string) => Promise<void>
  createGoal: (data: Omit<Goal, 'id' | 'created_at' | 'progreso'>) => Promise<Goal | null>
  updateGoal: (id: string, data: Partial<Goal>) => Promise<void>
  updateProgreso: (id: string, valorActual: number) => Promise<void>
  deleteGoal: (id: string) => Promise<void>
}

function calcularProgreso(valorActual: number, valorMeta: number): number {
  if (valorMeta <= 0) return 0
  return Math.min(100, Math.round((valorActual / valorMeta) * 100))
}

export const useGoalStore = create<GoalState>((set, get) => ({
  goals: [],
  isLoading: false,

  loadGoals: async (startupId: string) => {
    set({ isLoading: true })
    const { data } = await supabase
      .from('goals')
      .select('*')
      .eq('startup_id', startupId)
      .order('created_at', { ascending: true })

    set({ goals: (data as Goal[]) ?? [], isLoading: false })
  },

  createGoal: async (data) => {
    const progreso = calcularProgreso(data.valor_actual, data.valor_meta)
    const { data: created, error } = await supabase
      .from('goals')
      .insert({ ...data, progreso })
      .select()
      .single()

    if (error || !created) return null

    const goal = created as Goal
    set((s) => ({ goals: [...s.goals, goal] }))
    return goal
  },

  updateGoal: async (id, data) => {
    const existing = get().goals.find((g) => g.id === id)
    const progreso =
      data.valor_actual !== undefined || data.valor_meta !== undefined
        ? calcularProgreso(
            data.valor_actual ?? existing?.valor_actual ?? 0,
            data.valor_meta ?? existing?.valor_meta ?? 1,
          )
        : undefined

    const payload = progreso !== undefined ? { ...data, progreso } : data

    await supabase.from('goals').update(payload).eq('id', id)

    set((s) => ({
      goals: s.goals.map((g) => (g.id === id ? { ...g, ...payload } : g)),
    }))
  },

  updateProgreso: async (id, valorActual) => {
    const goal = get().goals.find((g) => g.id === id)
    if (!goal) return

    const progreso = calcularProgreso(valorActual, goal.valor_meta)
    const estado: Goal['estado'] =
      progreso >= 100 ? 'completado' : goal.estado === 'completado' ? 'activo' : goal.estado

    await supabase.from('goals').update({ valor_actual: valorActual, progreso, estado }).eq('id', id)

    set((s) => ({
      goals: s.goals.map((g) =>
        g.id === id ? { ...g, valor_actual: valorActual, progreso, estado } : g,
      ),
    }))
  },

  deleteGoal: async (id) => {
    await supabase.from('goals').delete().eq('id', id)
    set((s) => ({ goals: s.goals.filter((g) => g.id !== id) }))
  },
}))
