import { create } from 'zustand'

interface Message {
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}

interface MaestroState {
  isOpen: boolean
  messages: Message[]
  creditosUsados: number
  creditosLimite: number
  toggleChat: () => void
  addMessage: (message: Message) => void
  setCreditos: (usados: number, limite: number) => void
}

export const useMaestroStore = create<MaestroState>((set) => ({
  isOpen: false,
  messages: [],
  creditosUsados: 0,
  creditosLimite: 20,
  toggleChat: () => set((state) => ({ isOpen: !state.isOpen })),
  addMessage: (message) =>
    set((state) => ({ messages: [...state.messages, message] })),
  setCreditos: (usados, limite) =>
    set({ creditosUsados: usados, creditosLimite: limite }),
}))
