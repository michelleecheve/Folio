import { create } from 'zustand'
import { supabase } from '../lib/supabase'
import type { Startup } from '../types/startup'

interface StartupState {
  startups: Startup[]
  activeStartupId: string | null
  isLoading: boolean
  setStartups: (startups: Startup[]) => void
  setActiveStartup: (id: string) => void
  loadStartups: (userId: string) => Promise<void>
}

export const useStartupStore = create<StartupState>((set, get) => ({
  startups: [],
  activeStartupId: null,
  isLoading: false,

  setStartups: (startups) => set({ startups }),

  setActiveStartup: (id) => set({ activeStartupId: id }),

  loadStartups: async (userId: string) => {
    set({ isLoading: true })
    const { data } = await supabase
      .from('startups')
      .select('*')
      .eq('user_id', userId)
      .eq('activo', true)
      .order('created_at', { ascending: true })

    const startups = (data as Startup[]) ?? []
    set({ startups, isLoading: false })

    // Si no hay startup activo elegido, usar el primero
    if (!get().activeStartupId && startups.length > 0) {
      set({ activeStartupId: startups[0].id })
    }
  },
}))
