import { Navigate } from 'react-router-dom'
import { useAuthStore } from '../store/useAuthStore'
import { useTranslation } from 'react-i18next'

interface ProtectedRouteProps {
  children: React.ReactNode
  /** Si true, no redirige a /onboarding aunque el perfil no esté completado */
  skipOnboardingCheck?: boolean
}

export default function ProtectedRoute({ children, skipOnboardingCheck }: ProtectedRouteProps) {
  const { session, profile, isLoading } = useAuthStore()
  const { t } = useTranslation()

  if (isLoading) {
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
        }}
      >
        {t('common.loading')}
      </div>
    )
  }

  if (!session) {
    return <Navigate to="/login" replace />
  }

  if (!skipOnboardingCheck && profile && !profile.onboarding_completado) {
    return <Navigate to="/onboarding" replace />
  }

  return <>{children}</>
}
