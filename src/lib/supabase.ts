import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL ?? ''
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY ?? ''

// Flag para mostrar pantalla de configuración en dev sin credenciales
export const supabaseConfigMissing = !supabaseUrl || !supabaseAnonKey

// Creamos el cliente siempre (con placeholders si faltan vars) para que los
// imports no rompan — pero ninguna llamada funcionará hasta poner las vars reales.
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-anon-key'
)
