import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from './store/useAuthStore'
import { supabaseConfigMissing } from './lib/supabase'
import AppLayout from './components/AppLayout'
import ToastContainer from './components/ui/Toast'

// Auth
import LoginPage from './pages/auth/LoginPage'
import RegistroPage from './pages/auth/RegistroPage'
import RecuperarContrasenaPage from './pages/auth/RecuperarContrasenaPage'

// Pages
import OnboardingPage from './pages/onboarding/OnboardingPage'
import DashboardPage from './pages/dashboard/DashboardPage'
import GoalsPage from './pages/goals/GoalsPage'
import TasksPage from './pages/tasks/TasksPage'
import FinancePage from './pages/finance/FinancePage'
import CRMPage from './pages/crm/CRMPage'
import InventoryPage from './pages/inventory/InventoryPage'
import MarketingPage from './pages/marketing/MarketingPage'
import TeamPage from './pages/team/TeamPage'
import CapacitacionPage from './pages/capacitacion/CapacitacionPage'
import ManifestacionPage from './pages/manifestacion/ManifestacionPage'
import PrivacyPolicyPage from './pages/legal/PrivacyPolicyPage'
import TermsPage from './pages/legal/TermsPage'
import AjustesPage from './pages/ajustes/AjustesPage'

// Loading screen mínimo mientras se comprueba la sesión
function LoadingScreen() {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100dvh',
        fontFamily: 'var(--font-body)',
        color: 'var(--color-text-muted)',
        fontSize: '14px',
        backgroundColor: 'var(--color-bg)',
      }}
    >
      Cargando…
    </div>
  )
}

// Layout para rutas autenticadas — valida sesión + onboarding
function AuthenticatedLayout() {
  const { session, profile, isLoading } = useAuthStore()

  if (isLoading) return <LoadingScreen />
  if (!session) return <Navigate to="/login" replace />
  if (profile && !profile.onboarding_completado) return <Navigate to="/onboarding" replace />

  return (
    <AppLayout />
  )
}

// Layout para onboarding — solo requiere sesión (no onboarding completado)
function OnboardingLayout() {
  const { session, profile, isLoading } = useAuthStore()

  if (isLoading) return <LoadingScreen />
  if (!session) return <Navigate to="/login" replace />
  // Si ya completó el onboarding, ir al dashboard
  if (profile?.onboarding_completado) return <Navigate to="/dashboard" replace />

  return <Outlet />
}

// Rutas dentro del router — usa isLoading para el guard global
function AppRoutes() {
  const isLoading = useAuthStore((s) => s.isLoading)

  // Mientras carga la sesión, no renderizamos nada para evitar flashes
  // (solo afecta rutas públicas que dependen del estado de auth)
  if (isLoading) return <LoadingScreen />

  return (
    <Routes>
      {/* Redirect raíz → login */}
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* Rutas públicas */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/registro" element={<RegistroPage />} />
      <Route path="/recuperar-contrasena" element={<RecuperarContrasenaPage />} />
      <Route path="/privacidad" element={<PrivacyPolicyPage />} />
      <Route path="/terminos" element={<TermsPage />} />

      {/* Onboarding */}
      <Route element={<OnboardingLayout />}>
        <Route path="/onboarding" element={<OnboardingPage />} />
      </Route>

      {/* App principal — con Sidebar */}
      <Route element={<AuthenticatedLayout />}>
        <Route path="/dashboard" element={<DashboardPage />} />

        {/* Módulos por startup */}
        <Route path="/startup/:startupId/goals"     element={<GoalsPage />} />
        <Route path="/startup/:startupId/tasks"     element={<TasksPage />} />
        <Route path="/startup/:startupId/finance"   element={<FinancePage />} />
        <Route path="/startup/:startupId/crm"       element={<CRMPage />} />
        <Route path="/startup/:startupId/inventory" element={<InventoryPage />} />
        <Route path="/startup/:startupId/marketing" element={<MarketingPage />} />
        <Route path="/startup/:startupId/team"      element={<TeamPage />} />

        {/* Módulos globales */}
        <Route path="/capacitacion"  element={<CapacitacionPage />} />
        <Route path="/manifestacion" element={<ManifestacionPage />} />

        {/* Ajustes */}
        <Route path="/ajustes" element={<AjustesPage />} />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

export default function App() {
  const initialize = useAuthStore((s) => s.initialize)

  useEffect(() => {
    // No inicializar si faltan credenciales de Supabase
    if (supabaseConfigMissing) return
    let cleanup: (() => void) | undefined
    initialize().then((unsub) => { cleanup = unsub })
    return () => { cleanup?.() }
  }, [initialize])

  // Mostrar pantalla de configuración cuando faltan las vars de entorno
  if (supabaseConfigMissing) {
    return <SetupScreen />
  }

  return (
    <BrowserRouter>
      <AppRoutes />
      <ToastContainer />
    </BrowserRouter>
  )
}

// Pantalla de ayuda para configurar el .env en desarrollo
function SetupScreen() {
  return (
    <div
      style={{
        minHeight: '100dvh',
        backgroundColor: 'var(--color-bg-secondary)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        fontFamily: 'var(--font-body)',
      }}
    >
      <div
        style={{
          maxWidth: '480px',
          width: '100%',
          backgroundColor: 'var(--color-bg)',
          border: '1px solid var(--color-border)',
          padding: '40px',
        }}
      >
        <h1
          style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '24px',
            fontWeight: 700,
            color: 'var(--color-text)',
            margin: '0 0 8px',
          }}
        >
          Fólio
        </h1>
        <p style={{ fontSize: '13px', color: 'var(--color-text-muted)', margin: '0 0 28px' }}>
          Configuración requerida
        </p>

        <p style={{ fontSize: '14px', color: 'var(--color-text)', margin: '0 0 16px' }}>
          Faltan las variables de entorno de Supabase. Crea un archivo{' '}
          <code style={{ fontFamily: 'var(--font-mono)', fontSize: '13px' }}>.env</code>{' '}
          en la raíz del proyecto con:
        </p>

        <pre
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '12px',
            backgroundColor: 'var(--color-bg-secondary)',
            border: '1px solid var(--color-border)',
            padding: '16px',
            margin: '0 0 20px',
            overflowX: 'auto',
            lineHeight: 1.6,
          }}
        >
          {`VITE_SUPABASE_URL=https://xxxx.supabase.co\nVITE_SUPABASE_ANON_KEY=tu-anon-key`}
        </pre>

        <p style={{ fontSize: '13px', color: 'var(--color-text-muted)', margin: 0 }}>
          Encuéntralas en tu proyecto de Supabase en{' '}
          <strong>Settings → API</strong>. Luego reinicia el servidor de desarrollo.
        </p>
      </div>
    </div>
  )
}
