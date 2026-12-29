import { Link, useLocation } from 'react-router-dom'

function CompassIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4.35-4.35" />
    </svg>
  )
}

function TicketListIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-4V7z" />
      <line x1="15" y1="6" x2="15" y2="18" strokeDasharray="2 2" />
    </svg>
  )
}

function MessagesIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  )
}

function UserIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-3.8 3.6-6 8-6s8 2.2 8 6" />
    </svg>
  )
}

const tabs = [
  { label: 'Explore', to: '/feed', Icon: CompassIcon, requiresAuth: false },
  { label: 'Activities', to: '/activities', Icon: TicketListIcon, requiresAuth: true },
  { label: 'Messages', to: '/messages', Icon: MessagesIcon, requiresAuth: true },
  { label: 'Profile', to: '/profile', Icon: UserIcon, requiresAuth: false },
]

export default function BottomNav({ dmUnread = 0, isAuthed = false, onAuth }) {
  const location = useLocation()
  const currentPath = location.pathname

  // Keep unauthenticated landing page clean on mobile viewports
  if (!isAuthed && currentPath === '/') return null

  const handleTabClick = (e, tab) => {
    if (tab.requiresAuth && !isAuthed) {
      e.preventDefault()
      if (onAuth) onAuth('signin')
    }
  }

  return (
    <nav
      aria-label="Mobile navigation"
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 700,
        backgroundColor: 'var(--bg-canvas)',
        backgroundImage: 'var(--paper-texture)',
        backgroundRepeat: 'repeat',
        backgroundSize: '224px 224px',
        borderTop: '1.5px solid var(--border-ink)',
        display: 'flex',
        height: 60,
      }}
    >
      {tabs.map((tab) => {
        const isActive =
          currentPath === tab.to || (tab.to === '/feed' && currentPath === '/')
        const TabIcon = tab.Icon
        return (
          <Link
            key={tab.to}
            to={tab.to}
            onClick={(e) => handleTabClick(e, tab)}
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 3,
              textDecoration: 'none',
              position: 'relative',
              color: isActive ? 'var(--primary-text)' : 'var(--text-muted)',
              transition: 'color 0.15s ease',
            }}
          >
            {isActive && (
              <span
                style={{
                  position: 'absolute',
                  top: 0,
                  left: '22%',
                  right: '22%',
                  height: 2.5,
                  background: 'var(--primary)',
                }}
              />
            )}
            <TabIcon />
            <span
              style={{
                fontSize: 11,
                fontWeight: isActive ? 700 : 500,
              }}
            >
              {tab.label}
            </span>

            {tab.to === '/messages' && dmUnread > 0 && (
              <span
                className="tabular-nums"
                style={{
                  position: 'absolute',
                  top: 5,
                  right: 'calc(50% - 19px)',
                  minWidth: 16,
                  height: 16,
                  padding: '0 4px',
                  background: 'var(--danger)',
                  borderRadius: 999,
                  fontSize: 9.5,
                  fontWeight: 700,
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {dmUnread > 99 ? '99+' : dmUnread}
              </span>
            )}
          </Link>
        )
      })}
    </nav>
  )
}
