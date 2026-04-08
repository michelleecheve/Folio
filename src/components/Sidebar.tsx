import { useTranslation } from 'react-i18next'
import { NavLink, useNavigate, useParams } from 'react-router-dom'
import {
  SquaresFour,
  Flag,
  CheckSquare,
  ChartLine,
  UsersThree,
  Package,
  Megaphone,
  Users,
  BookOpen,
  Star,
  Gear,
  Plus,
  X,
} from '@phosphor-icons/react'
import { useAuthStore } from '../store/useAuthStore'
import { useStartupStore } from '../store/useStartupStore'
import StartupSwitcher from './StartupSwitcher'

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
}

interface NavItem {
  to: string
  label: string
  icon: React.ReactNode
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { signOut, profile } = useAuthStore()
  const { activeStartupId, startups } = useStartupStore()
  const params = useParams()

  // El ID de startup a usar: preferir el de la URL si existe, si no el activo del store
  const startupId = params.startupId ?? activeStartupId ?? startups[0]?.id ?? null

  const startupModules: NavItem[] = startupId
    ? [
        { to: `/startup/${startupId}/goals`,     label: t('nav.goals'),     icon: <Flag size={16} /> },
        { to: `/startup/${startupId}/tasks`,     label: t('nav.tasks'),     icon: <CheckSquare size={16} /> },
        { to: `/startup/${startupId}/finance`,   label: t('nav.finance'),   icon: <ChartLine size={16} /> },
        { to: `/startup/${startupId}/crm`,       label: t('nav.crm'),       icon: <UsersThree size={16} /> },
        { to: `/startup/${startupId}/inventory`, label: t('nav.inventory'), icon: <Package size={16} /> },
        { to: `/startup/${startupId}/marketing`, label: t('nav.marketing'), icon: <Megaphone size={16} /> },
        { to: `/startup/${startupId}/team`,      label: t('nav.team'),      icon: <Users size={16} /> },
      ]
    : []

  const handleSignOut = async () => {
    await signOut()
    navigate('/login', { replace: true })
  }

  return (
    <aside
      style={{
        ...styles.sidebar,
        transform: isOpen ? 'translateX(0)' : undefined,
      }}
      className={`sidebar-base ${isOpen ? 'sidebar-open' : ''}`}
      aria-label="Navegación principal"
    >
      {/* Header */}
      <div style={styles.header}>
        <span style={styles.logo}>Fólio</span>
        {/* Botón cerrar — solo en mobile */}
        <button
          onClick={onClose}
          style={styles.closeBtn}
          className="md:hidden"
          aria-label="Cerrar menú"
        >
          <X size={18} />
        </button>
      </div>

      {/* Startup switcher */}
      <StartupSwitcher />

      {/* Nav principal */}
      <nav style={styles.nav}>
        {/* Dashboard */}
        <NavItem to="/dashboard" label={t('nav.dashboard')} icon={<SquaresFour size={16} />} onClick={onClose} />

        {/* Módulos del startup activo */}
        {startupId && (
          <div style={styles.section}>
            <p style={styles.sectionLabel}>
              {startups.find((s) => s.id === startupId)?.nombre ?? 'Startup'}
            </p>
            {startupModules.map((item) => (
              <NavItem key={item.to} to={item.to} label={item.label} icon={item.icon} onClick={onClose} />
            ))}
          </div>
        )}

        {/* Módulos globales */}
        <div style={styles.section}>
          <p style={styles.sectionLabel}>Global</p>
          <NavItem to="/capacitacion" label={t('nav.capacitacion')} icon={<BookOpen size={16} />} onClick={onClose} />
          <NavItem to="/manifestacion" label={t('nav.manifestacion')} icon={<Star size={16} />} onClick={onClose} />
        </div>

        {/* Nuevo startup */}
        <button
          onClick={() => { navigate('/dashboard'); onClose() }}
          style={styles.newStartupBtn}
        >
          <Plus size={14} weight="bold" />
          <span>{t('nav.newStartup')}</span>
        </button>
      </nav>

      {/* Footer */}
      <div style={styles.footer}>
        <div style={styles.footerDivider} />

        {/* Créditos IA */}
        {profile && (
          <div style={styles.credits}>
            <span style={styles.creditsLabel}>
              {t('nav.maestro')}
            </span>
            <span style={styles.creditsCount}>
              {profile.creditos_ia_usados}/{profile.creditos_ia_limite}
            </span>
          </div>
        )}

        <button
          onClick={() => { navigate('/ajustes'); onClose() }}
          style={styles.footerBtn}
        >
          <Gear size={15} />
          <span>{t('nav.settings')}</span>
        </button>

        <button
          onClick={handleSignOut}
          style={{ ...styles.footerBtn, color: 'var(--color-text-muted)' }}
        >
          <span>{t('auth.logout')}</span>
        </button>
      </div>
    </aside>
  )
}

// NavItem con estilo activo
function NavItem({ to, label, icon, onClick }: NavItem & { onClick: () => void }) {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      style={({ isActive }) => ({
        ...styles.navLink,
        backgroundColor: isActive ? 'var(--color-bg-secondary)' : 'transparent',
        color: isActive ? 'var(--color-text)' : 'var(--color-text-muted)',
        fontWeight: isActive ? 600 : 400,
        borderLeft: isActive ? '2px solid var(--color-text)' : '2px solid transparent',
      })}
    >
      <span style={styles.navIcon}>{icon}</span>
      <span>{label}</span>
    </NavLink>
  )
}

const styles: Record<string, React.CSSProperties> = {
  sidebar: {
    position: 'fixed',
    top: 0,
    left: 0,
    height: '100dvh',
    width: '240px',
    backgroundColor: 'var(--color-bg)',
    borderRight: '1px solid var(--color-border)',
    display: 'flex',
    flexDirection: 'column',
    zIndex: 40,
    overflowY: 'auto',
    overflowX: 'hidden',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '20px 16px 16px',
    borderBottom: '1px solid var(--color-border)',
    marginBottom: '12px',
    flexShrink: 0,
  },
  logo: {
    fontFamily: 'var(--font-heading)',
    fontSize: '20px',
    fontWeight: 700,
    color: 'var(--color-text)',
    letterSpacing: '-0.5px',
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: 'var(--color-text-muted)',
    padding: '4px',
    display: 'flex',
    alignItems: 'center',
  },
  nav: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    padding: '4px 0',
    gap: '2px',
  },
  section: {
    marginTop: '8px',
  },
  sectionLabel: {
    fontSize: '11px',
    fontWeight: 600,
    color: 'var(--color-text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    padding: '8px 16px 4px',
    margin: 0,
  },
  navLink: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '7px 16px',
    textDecoration: 'none',
    fontSize: '13px',
    fontFamily: 'var(--font-body)',
    transition: 'background-color 0.1s',
    cursor: 'pointer',
  },
  navIcon: {
    display: 'flex',
    alignItems: 'center',
    flexShrink: 0,
  },
  newStartupBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '7px 16px',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontFamily: 'var(--font-body)',
    fontSize: '13px',
    color: 'var(--color-text-muted)',
    width: '100%',
    textAlign: 'left',
    marginTop: '4px',
  },
  footer: {
    flexShrink: 0,
    paddingBottom: '8px',
  },
  footerDivider: {
    height: '1px',
    backgroundColor: 'var(--color-border)',
    margin: '8px 0',
  },
  credits: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '6px 16px',
  },
  creditsLabel: {
    fontSize: '11px',
    color: 'var(--color-text-muted)',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  creditsCount: {
    fontSize: '11px',
    fontFamily: 'var(--font-mono)',
    color: 'var(--color-text-muted)',
  },
  footerBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '7px 16px',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontFamily: 'var(--font-body)',
    fontSize: '13px',
    color: 'var(--color-text-muted)',
    width: '100%',
    textAlign: 'left',
  },
}
