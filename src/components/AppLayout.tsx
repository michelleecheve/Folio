import { useState, useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { List } from '@phosphor-icons/react'
import { useAuthStore } from '../store/useAuthStore'
import { useStartupStore } from '../store/useStartupStore'
import Sidebar from './Sidebar'

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { user } = useAuthStore()
  const { loadStartups } = useStartupStore()

  // Cargar startups del usuario al montar el layout
  useEffect(() => {
    if (user?.id) {
      loadStartups(user.id)
    }
  }, [user?.id, loadStartups])

  // Cerrar sidebar al cambiar tamaño a desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) setSidebarOpen(false)
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return (
    <div style={styles.root}>
      {/* Overlay mobile */}
      {sidebarOpen && (
        <div
          style={styles.overlay}
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar — siempre montado, CSS controla visibilidad */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Contenido principal */}
      <div style={styles.main} className="md:ml-60">
        {/* Barra superior mobile (solo visible en < md) */}
        <div style={styles.mobileBar} className="md:hidden">
          <button
            style={styles.hamburger}
            onClick={() => setSidebarOpen(true)}
            aria-label="Abrir menú"
          >
            <List size={20} />
          </button>
          <span style={styles.mobileLogo}>Fólio</span>
          {/* Espacio para balancear el hamburger */}
          <div style={{ width: 36 }} />
        </div>

        {/* Página activa */}
        <main style={styles.content}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  root: {
    display: 'flex',
    height: '100dvh',
    overflow: 'hidden',
    backgroundColor: 'var(--color-bg)',
  },
  overlay: {
    position: 'fixed',
    inset: 0,
    zIndex: 30,
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
  },
  main: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    minWidth: 0,
  },
  mobileBar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 16px',
    height: '52px',
    borderBottom: '1px solid var(--color-border)',
    backgroundColor: 'var(--color-bg)',
    flexShrink: 0,
  },
  hamburger: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: 'var(--color-text)',
    display: 'flex',
    alignItems: 'center',
    padding: '8px',
    marginLeft: '-8px',
  },
  mobileLogo: {
    fontFamily: 'var(--font-heading)',
    fontSize: '18px',
    fontWeight: 700,
    color: 'var(--color-text)',
  },
  content: {
    flex: 1,
    overflow: 'auto',
  },
}
