import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '../../store/useAuthStore'
import { detectarLocale, type LocaleDetectado } from '../../lib/locale'

export default function RegistroPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { signUp, session } = useAuthStore()

  const [nombre, setNombre] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)
  const localeRef = useRef<LocaleDetectado | null>(null)

  useEffect(() => {
    localeRef.current = detectarLocale()
  }, [])

  useEffect(() => {
    if (session) navigate('/onboarding', { replace: true })
  }, [session, navigate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!nombre.trim()) { setError(t('auth.nameRequired')); return }
    if (!email.trim()) { setError(t('auth.emailRequired')); return }
    if (password.length < 8) { setError(t('auth.passwordMinLength')); return }

    setLoading(true)
    const { error: authError } = await signUp(email.trim(), password, nombre.trim(), localeRef.current ?? undefined)
    setLoading(false)

    if (authError) {
      setError(authError)
    } else {
      setSuccess(true)
    }
  }

  if (success) {
    return (
      <div style={styles.page}>
        <div style={styles.card}>
          <h1 style={styles.logo}>Fólio</h1>
          <div style={styles.successBox}>
            <p style={styles.successMsg}>{t('auth.registerSuccess')}</p>
          </div>
          <p style={styles.footer}>
            <Link to="/login" style={styles.link}>{t('auth.login')}</Link>
          </p>
        </div>
      </div>
    )
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.header}>
          <h1 style={styles.logo}>Fólio</h1>
          <p style={styles.tagline}>{t('app.tagline')}</p>
        </div>

        <form onSubmit={handleSubmit} style={styles.form} noValidate>
          <h2 style={styles.title}>{t('auth.register')}</h2>

          {error && <p style={styles.errorMsg}>{error}</p>}

          <div style={styles.field}>
            <label style={styles.label} htmlFor="nombre">{t('auth.name')}</label>
            <input
              id="nombre"
              type="text"
              autoComplete="name"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              style={styles.input}
              disabled={loading}
            />
          </div>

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
            <label style={styles.label} htmlFor="password">{t('auth.password')}</label>
            <input
              id="password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={styles.input}
              disabled={loading}
            />
          </div>

          <button type="submit" style={styles.btn} disabled={loading}>
            {loading ? t('common.loading') : t('auth.register')}
          </button>
        </form>

        <p style={styles.footer}>
          {t('auth.hasAccount')}{' '}
          <Link to="/login" style={styles.link}>{t('auth.login')}</Link>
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
    textAlign: 'center',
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
  successBox: {
    backgroundColor: '#f0faf5',
    border: '1px solid var(--color-success)',
    padding: '16px',
    marginTop: '24px',
  },
  successMsg: {
    fontSize: '14px',
    color: 'var(--color-success)',
    margin: 0,
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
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
