import { Link, useLocation, useNavigate } from 'react-router-dom'
import Avatar from '../ui/Avatar.jsx'
import { useAuth } from '../../context/AuthContext.jsx'

function TicketMark({ size = 26 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <g transform="rotate(-38 14 14)">
        <path
          d="M4 8.5C4 7.67 4.67 7 5.5 7H22.5C23.33 7 24 7.67 24 8.5V11.4C22.65 11.64 21.65 12.71 21.65 14C21.65 15.29 22.65 16.36 24 16.6V19.5C24 20.33 23.33 21 22.5 21H5.5C4.67 21 4 20.33 4 19.5V16.6C5.35 16.36 6.35 15.29 6.35 14C6.35 12.71 5.35 11.64 4 11.4V8.5Z"
          stroke="currentColor"
          strokeWidth="1.85"
          strokeLinejoin="round"
        />
        <line
          x1="15.5"
          y1="8.5"
          x2="15.5"
          y2="19.5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeDasharray="2 2"
        />
      </g>
    </svg>
  )
}

function SunIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  )
}

function BellIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  )
}

function ChatIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  )
}

export default function Navbar({
  isAuthed,
  notifCount = 0,
  dmUnread = 0,
  onAuth,
  onToggleNotifs,
  isMobile,
  theme = 'light',
  onToggleTheme,
}) {
  const { user } = useAuth()
  const isNasim =
    user?.handle?.toLowerCase() === 'error-nasim' ||
    user?.id === 'u1' ||
    user?.email?.toLowerCase() === 'nasim@findmate.local'
  const userInitials =
    user?.avatar && (isNasim || user.avatar !== 'AN')
      ? user.avatar
      : user?.name
        ? user.name
            .trim()
            .split(/\s+/)
            .map((w) => w[0])
            .join('')
            .toUpperCase()
            .substring(0, 2)
        : user?.handle
          ? user.handle.substring(0, 2).toUpperCase()
          : 'ME'

  const location = useLocation()
  const navigate = useNavigate()
  const currentPath = location.pathname

  const authedNavLinks = [
    { label: 'Explore Lobbies', to: '/feed' },
    { label: 'Activities', to: '/activities' },
    { label: 'Messages', to: '/messages' },
  ]

  const unauthedNavLinks = [
    { label: 'Explore Lobbies', to: '/feed' },
    { label: 'How It Works', to: '/#how-it-works' },
  ]

  const navLinks = isAuthed ? authedNavLinks : unauthedNavLinks

  const isLinkActive = (link) => {
    if (isAuthed) {
      if (link.to === '/feed') return currentPath === '/feed' || currentPath === '/'
      return currentPath === link.to
    }
    if (link.label === 'Explore Lobbies') return currentPath === '/feed'
    if (link.label === 'How It Works') return currentPath === '/' && location.hash === '#how-it-works'
    return false
  }

  const handleNavLinkClick = (e, link) => {
    if (link.label === 'How It Works') {
      if (currentPath === '/') {
        e.preventDefault()
        const el = document.getElementById('how-it-works')
        if (el) el.scrollIntoView({ behavior: 'smooth' })
      } else {
        e.preventDefault()
        navigate('/')
        setTimeout(() => {
          const el = document.getElementById('how-it-works')
          if (el) el.scrollIntoView({ behavior: 'smooth' })
        }, 120)
      }
    }
  }

  if (isMobile) {
    return (
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 700,
          backgroundColor: 'var(--bg-canvas)',
          backgroundImage: 'var(--paper-texture)',
          backgroundRepeat: 'repeat',
          backgroundSize: '224px 224px',
          borderBottom: '1px solid var(--border-ink)',
          height: 58,
          display: 'flex',
          alignItems: 'center',
          padding: '0 16px',
          gap: 10,
        }}
      >
        <Link
          to={isAuthed ? '/feed' : '/'}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            textDecoration: 'none',
            color: 'var(--text-primary)',
            flexShrink: 0,
          }}
        >
          <TicketMark size={24} />
          <span
            style={{
              fontWeight: 800,
              fontSize: 18,
              letterSpacing: '-0.02em',
              color: 'var(--text-primary)',
            }}
          >
            FindMate
          </span>
        </Link>

        <div style={{ flex: 1 }} />

        {onToggleTheme && (
          <button
            onClick={onToggleTheme}
            aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            style={{
              width: 34,
              height: 34,
              borderRadius: 6,
              background: 'transparent',
              border: '1px solid var(--border-subtle)',
              color: 'var(--text-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            {theme === 'light' ? <MoonIcon /> : <SunIcon />}
          </button>
        )}

        {isAuthed ? (
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <Link
              to="/messages"
              aria-label="Messages"
              style={{
                position: 'relative',
                width: 34,
                height: 34,
                borderRadius: 6,
                border: '1px solid var(--border-subtle)',
                color: 'var(--text-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                textDecoration: 'none',
              }}
            >
              <ChatIcon />
              {dmUnread > 0 && (
                <span
                  className="tabular-nums"
                  style={{
                    position: 'absolute',
                    top: -4,
                    right: -4,
                    minWidth: 16,
                    height: 16,
                    background: 'var(--danger)',
                    borderRadius: 999,
                    fontSize: 10,
                    fontWeight: 700,
                    color: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '0 4px',
                  }}
                >
                  {dmUnread > 99 ? '99+' : dmUnread}
                </span>
              )}
            </Link>
            <button
              onClick={onToggleNotifs}
              aria-label="Notifications"
              style={{
                position: 'relative',
                width: 34,
                height: 34,
                borderRadius: 6,
                background: 'transparent',
                border: '1px solid var(--border-subtle)',
                color: 'var(--text-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <BellIcon />
              {notifCount > 0 && (
                <span
                  className="tabular-nums"
                  style={{
                    position: 'absolute',
                    top: -4,
                    right: -4,
                    minWidth: 16,
                    height: 16,
                    background: 'var(--danger)',
                    borderRadius: 999,
                    fontSize: 10,
                    fontWeight: 700,
                    color: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '0 4px',
                  }}
                >
                  {notifCount > 99 ? '99+' : notifCount}
                </span>
              )}
            </button>
            <Link to="/profile" style={{ textDecoration: 'none', display: 'flex' }}>
              <Avatar initials={userInitials} size={32} />
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexShrink: 0 }}>
            <button
              onClick={onAuth}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-primary)',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
                padding: '6px 6px',
                whiteSpace: 'nowrap',
              }}
            >
              Sign In
            </button>
            <button
              onClick={onAuth}
              style={{
                background: 'var(--primary)',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: 6,
                fontSize: 12.5,
                fontWeight: 600,
                padding: '7px 11px',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              Create a Lobby
            </button>
          </div>
        )}
      </header>
    )
  }

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 700,
        backgroundColor: 'var(--bg-canvas)',
        backgroundImage: 'var(--paper-texture)',
        backgroundRepeat: 'repeat',
        backgroundSize: '224px 224px',
        borderBottom: '1px solid var(--border-ink)',
        height: 'clamp(62px, 4.72vw, 68px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 24px',
      }}
    >
      <div
        className="fm-container"
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr auto 1fr',
          alignItems: 'center',
          gap: 16,
        }}
      >
        {/* Left: Brand */}
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <Link
            to={isAuthed ? '/feed' : '/'}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 9,
              textDecoration: 'none',
              color: 'var(--text-primary)',
            }}
          >
            <TicketMark size={28} />
            <span
              style={{
                fontWeight: 800,
                fontSize: 21,
                letterSpacing: '-0.025em',
                color: 'var(--text-primary)',
                lineHeight: 1,
              }}
            >
              FindMate
            </span>
          </Link>
        </div>

        {/* Center: Primary Navigation */}
        <nav
          aria-label="Primary navigation"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 28,
          }}
        >
          {navLinks.map((link) => {
            const active = isLinkActive(link)
            return (
              <Link
                key={link.label}
                to={link.to}
                onClick={(e) => handleNavLinkClick(e, link)}
                style={{
                  position: 'relative',
                  textDecoration: 'none',
                  fontSize: 13.5,
                  fontWeight: active ? 700 : 500,
                  color: active ? 'var(--primary-text)' : 'var(--text-secondary)',
                  padding: '6px 0',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  borderBottom: active ? '2px solid var(--primary)' : '2px solid transparent',
                  transition: 'color 0.15s ease',
                }}
              >
                <span>{link.label}</span>
                {link.to === '/messages' && dmUnread > 0 && (
                  <span
                    className="tabular-nums"
                    style={{
                      minWidth: 18,
                      height: 18,
                      padding: '0 5px',
                      borderRadius: 999,
                      background: 'var(--danger)',
                      color: '#FFFFFF',
                      fontSize: 10.5,
                      fontWeight: 700,
                      display: 'inline-flex',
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

        {/* Right: Actions */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 14 }}>
          {isAuthed ? (
            <>
              {onToggleTheme && (
                <button
                  onClick={onToggleTheme}
                  title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
                  aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 6,
                    background: 'transparent',
                    border: '1px solid var(--border-subtle)',
                    color: 'var(--text-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  {theme === 'light' ? <MoonIcon /> : <SunIcon />}
                </button>
              )}

              <button
                onClick={onToggleNotifs}
                aria-label="Notifications"
                style={{
                  position: 'relative',
                  width: 34,
                  height: 34,
                  borderRadius: 6,
                  background: 'transparent',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--text-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <BellIcon />
                {notifCount > 0 && (
                  <span
                    className="tabular-nums"
                    style={{
                      position: 'absolute',
                      top: -5,
                      right: -5,
                      minWidth: 18,
                      height: 18,
                      padding: '0 4px',
                      borderRadius: 999,
                      background: 'var(--danger)',
                      color: '#FFFFFF',
                      fontSize: 10,
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {notifCount > 99 ? '99+' : notifCount}
                  </span>
                )}
              </button>

              {(user?.role === 'admin' || user?.role === 'super_admin') && (
                <Link
                  to="/admin"
                  style={{
                    textDecoration: 'none',
                    fontSize: 12,
                    fontFamily: 'var(--font-mono)',
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-ink)',
                    borderRadius: 5,
                    padding: '5px 10px',
                    letterSpacing: '0.03em',
                  }}
                >
                  ADMIN
                </Link>
              )}

              <Link
                to="/profile"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  textDecoration: 'none',
                  color: 'var(--text-primary)',
                }}
              >
                <Avatar initials={userInitials} size={32} />
                <span style={{ fontSize: 13, fontWeight: 600 }}>@{user?.handle || 'member'}</span>
              </Link>
            </>
          ) : (
            <>
              {onToggleTheme && currentPath !== '/' && (
                <button
                  onClick={onToggleTheme}
                  title={theme === 'light' ? 'Switch to Dark Ink Mode' : 'Switch to Ticket Stock Mode'}
                  aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 6,
                    background: 'transparent',
                    border: '1px solid var(--border-subtle)',
                    color: 'var(--text-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  {theme === 'light' ? <MoonIcon /> : <SunIcon />}
                </button>
              )}
              <button
                onClick={onAuth}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-primary)',
                  fontSize: 13.5,
                  fontWeight: 500,
                  cursor: 'pointer',
                  padding: '6px 4px',
                }}
              >
                Sign In
              </button>
              <button
                onClick={onAuth}
                style={{
                  background: 'var(--primary)',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: 7,
                  fontSize: 13.5,
                  fontWeight: 600,
                  padding: '9px 16px',
                  cursor: 'pointer',
                  lineHeight: 1.15,
                  transition: 'background-color 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'var(--primary-hover)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'var(--primary)'
                }}
              >
                Create a Lobby
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
