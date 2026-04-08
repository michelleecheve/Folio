import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '../../store/useAuthStore'

export default function LoginPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { signIn, session, profile } = useAuthStore()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Redirigir si ya hay sesión
  useEffect(() => {
    if (session) {
      if (profile && !profile.onboarding_completado) {
        navigate('/onboarding', { replace: true })
      } else {
        navigate('/dashboard', { replace: true })
      }
    }
  }, [session, profile, navigate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!email.trim()) { setError(t('auth.emailRequired')); return }
    if (password.length < 8) { setError(t('auth.passwordMinLength')); return }

    setLoading(true)
    const { error: authError } = await signIn(email.trim(), password)
    setLoading(false)

    if (authError) {
      setError(t('auth.invalidCredentials'))
    }
    // navigate se dispara por el useEffect cuando session cambia
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        {/* Logo / nombre */}
        <div style={styles.header}>
          <h1 style={styles.logo}>Fólio</h1>
          <p style={styles.tagline}>{t('app.tagline')}</p>
        </div>

        <form onSubmit={handleSubmit} style={styles.form} noValidate>
          <h2 style={styles.title}>{t('auth.login')}</h2>

          {error && <p style={styles.errorMsg}>{error}</p>}

          <div style={styles.field}>
            <label style={styles.label} htmlFor="email">{t('auth.email')}</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={styles.input}
              disabled={loading}
            />
          </div>

          <div style={styles.field}>
            <div style={styles.labelRow}>
              <label style={styles.label} htmlFor="password">{t('auth.password')}</label>
              <Link to="/recuperar-contrasena" style={styles.link}>
                {t('auth.forgotPassword')}
              </Link>
            </div>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={styles.input}
              disabled={loading}
            />
          </div>

          <button type="submit" style={styles.btn} disabled={loading}>
            {loading ? t('common.loading') : t('auth.login')}
          </button>
        </form>

        <p style={styles.footer}>
          {t('auth.noAccount')}{' '}
          <Link to="/registro" style={styles.link}>{t('auth.register')}</Link>
        </p>

        <div style={styles.legal}>
          <Link to="/privacidad" style={styles.legalLink}>{t('legal.privacy', 'Privacidad')}</Link>
          {' · '}
          <Link to="/terminos" style={styles.legalLink}>{t('legal.terms', 'Términos')}</Link>
        </div>
      </div>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: '100dvh',
    backgroundColor: 'var(--color-bg-secondary)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px 16px',
    fontFamily: 'var(--font-body)',
  },
  card: {
    width: '100%',
    maxWidth: '400px',
    backgroundColor: 'var(--color-bg)',
    border: '1px solid var(--color-border)',
    padding: '40px 32px',
  },
  header: {
    marginBottom: '32px',
    textAlign: 'center',
  },
  logo: {
    fontFamily: 'var(--font-heading)',
    fontSize: '28px',
    fontWeight: 700,
    color: 'var(--color-text)',
    margin: 0,
  },
  tagline: {
    fontSize: '13px',
    color: 'var(--color-text-muted)',
    marginTop: '6px',
    marginBottom: 0,
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  title: {
    fontFamily: 'var(--font-body)',
    fontSize: '16px',
    fontWeight: 600,
    color: 'var(--color-text)',
    margin: 0,
  },
  errorMsg: {
    fontSize: '13px',
    color: 'var(--color-danger)',
    backgroundColor: '#fdf2f2',
    border: '1px solid var(--color-danger)',
    padding: '10px 12px',
    margin: 0,
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  labelRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: '13px',
    fontWeight: 500,
    color: 'var(--color-text)',
  },
  input: {
    width: '100%',
    height: '44px',
    padding: '0 12px',
    border: '1px solid var(--color-border)',
    borderRadius: 0,
    fontSize: '14px',
    fontFamily: 'var(--font-body)',
    color: 'var(--color-text)',
    backgroundColor: 'var(--color-bg)',
    outline: 'none',
    boxSizing: 'border-box',
  },
  btn: {
    height: '44px',
    backgroundColor: 'var(--color-accent)',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: 0,
    fontSize: '14px',
    fontWeight: 600,
    fontFamily: 'var(--font-body)',
    cursor: 'pointer',
    marginTop: '4px',
  },
  link: {
    fontSize: '13px',
    color: 'var(--color-text)',
    textDecoration: 'underline',
  },
  footer: {
    textAlign: 'center',
    fontSize: '13px',
    color: 'var(--color-text-muted)',
    marginTop: '24px',
    marginBottom: 0,
  },
  legal: {
    textAlign: 'center',
    marginTop: '16px',
    fontSize: '12px',
    color: 'var(--color-text-muted)',
  },
  legalLink: {
    color: 'var(--color-text-muted)',
    textDecoration: 'none',
  },
}
