import { useTranslation } from 'react-i18next'
import Button from '../../components/ui/Button'

interface Props {
  onNext: () => void
}

export default function WelcomeStep({ onNext }: Props) {
  const { t } = useTranslation()

  return (
    <div style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 24px',
      maxWidth: '480px',
      margin: '0 auto',
      width: '100%',
    }}>
      {/* Ícono del Maestro */}
      <div style={{
        width: '72px',
        height: '72px',
        backgroundColor: 'var(--color-bg-secondary)',
        border: '1px solid var(--color-border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '32px',
        marginBottom: '32px',
        flexShrink: 0,
      }}>
        🧠
      </div>

      <h1 style={{
        fontFamily: 'var(--font-heading)',
        fontSize: '32px',
        fontWeight: 700,
        color: 'var(--color-text)',
        margin: '0 0 12px',
        textAlign: 'center',
        lineHeight: 1.2,
      }}>
        {t('onboarding.welcome.title')}
      </h1>

      <p style={{
        fontFamily: 'var(--font-body)',
        fontSize: '16px',
        fontWeight: 500,
        color: 'var(--color-text)',
        margin: '0 0 16px',
        textAlign: 'center',
      }}>
        {t('onboarding.welcome.subtitle')}
      </p>

      <p style={{
        fontFamily: 'var(--font-body)',
        fontSize: '14px',
        color: 'var(--color-text-muted)',
        margin: '0 0 40px',
        textAlign: 'center',
        lineHeight: 1.6,
        maxWidth: '360px',
      }}>
        {t('onboarding.welcome.description')}
      </p>

      {/* Puntos clave */}
      <div style={{
        width: '100%',
        border: '1px solid var(--color-border)',
        padding: '20px',
        marginBottom: '40px',
        backgroundColor: 'var(--color-bg-secondary)',
      }}>
        {[
          { emoji: '🎯', text: 'Un plan de 90 días hecho para ti' },
          { emoji: '📊', text: 'Seguimiento de ingresos, tareas y clientes' },
          { emoji: '🤝', text: 'El Maestro te guía en cada paso' },
        ].map((item, i) => (
          <div key={i} style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: i < 2 ? '0 0 12px' : '0',
            borderBottom: i < 2 ? '1px solid var(--color-border)' : 'none',
            marginBottom: i < 2 ? '12px' : '0',
          }}>
            <span style={{ fontSize: '18px', flexShrink: 0 }}>{item.emoji}</span>
            <span style={{ fontFamily: 'var(--font-body)', fontSize: '13px', color: 'var(--color-text)' }}>
              {item.text}
            </span>
          </div>
        ))}
      </div>

      <Button variant="primary" size="lg" fullWidth onClick={onNext}>
        {t('onboarding.welcome.start')}
      </Button>

      <p style={{
        fontFamily: 'var(--font-body)',
        fontSize: '12px',
        color: 'var(--color-text-muted)',
        marginTop: '16px',
        textAlign: 'center',
      }}>
        Tarda unos 3 minutos. Sin compromisos.
      </p>
    </div>
  )
}
