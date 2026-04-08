import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '../../store/useAuthStore'

export default function RecuperarContrasenaPage() {
  const { t } = useTranslation()
  const { resetPassword } = useAuthStore()

  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!email.trim()) { setError(t('auth.emailRequired')); return }

    setLoading(true)
    const { error: authError } = await resetPassword(email.trim())
    setLoading(false)

    if (authError) {
      setError(authError)
    } else {
      setSent(true)
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.header}>
          <h1 style={styles.logo}>Fólio</h1>
        </div>

        {sent ? (
          <div>
            <div style={styles.successBox}>
              <p style={styles.successMsg}>{t('auth.emailSent')}</p>
            </div>
            <p style={styles.footer}>
              <Link to="/login" style={styles.link}>{t('auth.login')}</Link>
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={styles.form} noValidate>
            <h2 style={styles.title}>{t('auth.resetPassword')}</h2>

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

            <button type="submit" style={styles.btn} disabled={loading}>
              {loading ? t('common.loading') : t('auth.resetPassword')}
            </button>

            <p style={styles.footer}>
              <Link to="/login" style={styles.link}>← {t('common.back')}</Link>
            </p>
          </form>
        )}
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
    marginBottom: '20px',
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
    margin: 0,
  },
}
