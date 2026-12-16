import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppState } from '../context/AppStateContext.jsx'
import Avatar from '../components/ui/Avatar.jsx'
import Button from '../components/ui/Button.jsx'
import Tag from '../components/ui/Tag.jsx'
import StatusBadge from '../components/ui/StatusBadge.jsx'
import CapacityBar from '../components/ui/CapacityBar.jsx'
import { categories, hashtagFilterPills } from '../data/lobbies.js'

function SearchSvg() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4.35-4.35" />
    </svg>
  )
}

function TicketEmptySvg() {
  return (
    <svg width="34" height="34" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <g transform="rotate(-18 14 14)">
        <path
          d="M4 8.5C4 7.67 4.67 7 5.5 7H22.5C23.33 7 24 7.67 24 8.5V11.4C22.65 11.64 21.65 12.71 21.65 14C21.65 15.29 22.65 16.36 24 16.6V19.5C24 20.33 23.33 21 22.5 21H5.5C4.67 21 4 20.33 4 19.5V16.6C5.35 16.36 6.35 15.29 6.35 14C6.35 12.71 5.35 11.64 4 11.4V8.5Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <line x1="15.5" y1="8.5" x2="15.5" y2="19.5" stroke="currentColor" strokeWidth="1.4" strokeDasharray="2 2" />
      </g>
    </svg>
  )
}

export default function DiscoverPage(props = {}) {
  const navigate = useNavigate()
  const appState = useAppState()
  const lobbies = props.lobbies ?? appState.lobbiesList ?? []
  const currentUser = props.currentUser ?? appState.currentUser ?? null
  const onCreateLobby =
    props.onCreateLobby ??
    (() => {
      if (!appState.isAuthed) appState.openAuth('signin')
      else appState.setShowCreateLobby(true)
    })
  const onApply = props.onApply ?? appState.handleJoinLobby
  const onCancelApplication =
    props.onCancelApplication ?? appState.handleCancelApplication
  const appliedLobbies =
    props.appliedLobbies ?? Array.from(appState.computedPendingLobbyIds || [])
  const acceptedLobbyIds =
    props.acceptedLobbyIds ?? appState.computedAcceptedLobbyIds ?? new Set()
  const onOpenChat = props.onOpenChat ?? appState.openGroupChat
  const onSelectLobby =
    props.onSelectLobby ?? ((lobby) => navigate(`/lobby/${lobby.id}`))
  const onReviewApplicants =
    props.onReviewApplicants ?? appState.openReviewApplicants
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')
  const [selectedTags, setSelectedTags] = useState([])
  const [sortBy, setSortBy] = useState('match')

  const toggleTag = (tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    )
  }

  let filtered = lobbies.filter((l) => {
    if (l.status === 'Closed' || l.status === 'Completed') return false

    const matchCategory = activeCategory === 'All' || l.category === activeCategory
    const matchSearch =
      !search ||
      l.title?.toLowerCase().includes(search.toLowerCase()) ||
      l.host?.toLowerCase().includes(search.toLowerCase()) ||
      (Array.isArray(l.tags) && l.tags.some((t) => t.toLowerCase().includes(search.toLowerCase())))
    const matchTags =
      selectedTags.length === 0 || (Array.isArray(l.tags) && selectedTags.some((t) => l.tags.includes(t)))
    return matchCategory && matchSearch && matchTags
  })

  filtered = [...filtered].sort((a, b) => {
    const aPinned = a.isPinned ? 1 : 0
    const bPinned = b.isPinned ? 1 : 0
    if (aPinned !== bPinned) return bPinned - aPinned

    if (sortBy === 'match') {
      return (b.matchScore || 0) - (a.matchScore || 0)
    } else if (sortBy === 'newest') {
      return String(b.id).localeCompare(String(a.id), undefined, { numeric: true })
    } else if (sortBy === 'slots') {
      return (b.max - b.joined) - (a.max - a.joined)
    }
    return 0
  })

  return (
    <div style={{ width: '100%', padding: '32px 24px 96px' }}>
      <div className="fm-container">
        {/* ── Top Header Row ── */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: 16,
            flexWrap: 'wrap',
            marginBottom: 24,
            paddingBottom: 18,
            borderBottom: '1px solid var(--border-subtle)',
          }}
        >
          <div>
            <h1
              style={{
                margin: 0,
                fontFamily: 'var(--font-display)',
                fontWeight: 400,
                fontSize: 'clamp(30px, 3.2vw, 38px)',
                letterSpacing: '0.01em',
                color: 'var(--text-primary)',
                lineHeight: 1.08,
              }}
            >
              ACTIVE LOBBIES
            </h1>
            <p className="tabular-nums" style={{ margin: '6px 0 0', fontSize: 14, color: 'var(--text-secondary)' }}>
              {filtered.length} live campus {filtered.length === 1 ? 'pass' : 'passes'} open for pitches
            </p>
          </div>
          <Button v="primary" onClick={onCreateLobby}>
            + Create a Lobby
          </Button>
        </div>

        {/* ── Search & Sort Row ── */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
          <div style={{ flex: '1 1 260px', position: 'relative' }}>
            <span
              style={{
                position: 'absolute',
                left: 13,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <SearchSvg />
            </span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search lobbies, courses, tags, hosts…"
              style={{
                width: '100%',
                padding: '11px 14px 11px 38px',
                background: 'var(--bg-input)',
                border: '1.5px solid var(--border-ink)',
                borderRadius: 7,
                color: 'var(--text-primary)',
                fontSize: 14,
              }}
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            style={{
              padding: '11px 14px',
              background: 'var(--bg-input)',
              border: '1.5px solid var(--border-ink)',
              borderRadius: 7,
              color: 'var(--text-primary)',
              fontSize: 13.5,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <option value="match">Sort: Match Score</option>
            <option value="newest">Sort: Newest</option>
            <option value="slots">Sort: Open Slots</option>
          </select>
        </div>

        {/* ── Category Strip (Admit-One Pass Bar) ── */}
        <div
          role="tablist"
          aria-label="Lobby categories"
          style={{
            display: 'flex',
            gap: 4,
            marginBottom: 14,
            overflowX: 'auto',
            padding: '4px 6px',
            border: '1.5px solid var(--border-ink)',
            borderRadius: 8,
          }}
        >
          {categories.map((cat) => {
            const active = activeCategory === cat
            return (
              <button
                key={cat}
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(cat)}
                style={{
                  padding: '7px 14px',
                  borderRadius: 5,
                  background: active ? 'var(--bg-surface-alt)' : 'transparent',
                  border: 'none',
                  color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                  fontSize: 13.5,
                  fontWeight: active ? 700 : 500,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  transition: 'background-color 0.14s ease',
                }}
              >
                {cat}
              </button>
            )
          })}
        </div>

        {/* ── Hashtag Filter Pills ── */}
        <div style={{ display: 'flex', gap: 7, marginBottom: 26, flexWrap: 'wrap' }}>
          {hashtagFilterPills.map((tag) => {
            const isSelected = selectedTags.includes(tag)
            return (
              <button
                key={tag}
                onClick={() => toggleTag(tag)}
                style={{
                  padding: '4px 11px',
                  borderRadius: 5,
                  background: isSelected ? 'var(--primary)' : 'transparent',
                  border: `1px solid ${isSelected ? 'var(--primary)' : 'var(--text-faint)'}`,
                  color: isSelected ? '#FFFFFF' : 'var(--text-secondary)',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontFamily: 'var(--font-mono)',
                  transition: 'all 0.14s ease',
                }}
              >
                {tag}
              </button>
            )
          })}
        </div>

        {/* ── Lobby Pass Grid ── */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))',
            gap: 20,
          }}
        >
          {filtered.map((lobby) => (
            <LobbyCard
              key={lobby.id}
              lobby={lobby}
              currentUser={currentUser}
              onSelect={() => onSelectLobby(lobby)}
              onApply={onApply}
              onCancelApplication={onCancelApplication}
              applied={
                appliedLobbies instanceof Set
                  ? appliedLobbies.has(lobby.id) || appliedLobbies.has(String(lobby.id))
                  : (appliedLobbies || []).some((id) => String(id) === String(lobby.id))
              }
              isAccepted={
                acceptedLobbyIds instanceof Set
                  ? acceptedLobbyIds.has(lobby.id) || acceptedLobbyIds.has(String(lobby.id))
                  : (acceptedLobbyIds || []).some((id) => String(id) === String(lobby.id))
              }
              onOpenChat={onOpenChat}
              onReviewApplicants={onReviewApplicants}
              onViewProfile={(h) => navigate(`/profile/${h}`)}
            />
          ))}

          {filtered.length === 0 && (
            <div
              className="fm-ticket"
              style={{
                gridColumn: '1 / -1',
                textAlign: 'center',
                padding: '54px 24px',
                borderRadius: 8,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 10,
                margin: '8px 0',
              }}
            >
              <div style={{ color: 'var(--text-primary)' }}>
                <TicketEmptySvg />
              </div>
              <h3
                style={{
                  margin: 0,
                  fontFamily: 'var(--font-display)',
                  fontWeight: 400,
                  fontSize: 24,
                  color: 'var(--text-primary)',
                }}
              >
                NO ACTIVE PASSES MATCHING THIS FILTER
              </h3>
              <p style={{ margin: 0, fontSize: 14, color: 'var(--text-muted)', maxWidth: 400, lineHeight: 1.55 }}>
                Post the first campus lobby for your assignment, lab report, study group, coding sprint, or match.
              </p>
              <Button v="primary" onClick={onCreateLobby} style={{ marginTop: 8 }}>
                + Create First Lobby
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function LobbyCard({
  lobby,
  currentUser,
  onSelect,
  onApply,
  onCancelApplication,
  applied,
  isAccepted,
  onOpenChat,
  onViewProfile,
  onReviewApplicants,
}) {
  const [hovered, setHovered] = useState(false)
  const isFull = lobby.joined >= lobby.max
  const isHost =
    (currentUser?.handle && lobby.handle?.toLowerCase() === currentUser.handle.toLowerCase()) ||
    (currentUser?.name && lobby.host?.toLowerCase() === currentUser.name.toLowerCase())

  return (
    <div
      onClick={onSelect}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="fm-ticket"
      style={{
        borderRadius: 8,
        borderColor: hovered ? 'var(--primary)' : 'var(--border-ink)',
        display: 'flex',
        flexDirection: 'column',
        cursor: 'pointer',
        transition: 'border-color 0.16s ease, box-shadow 0.16s ease',
        boxShadow: hovered ? 'var(--card-shadow-hover)' : 'var(--card-shadow)',
        overflow: 'hidden',
      }}
    >
      {/* Top Pass Body */}
      <div style={{ padding: '18px 20px 16px', display: 'flex', flexDirection: 'column', gap: 12, flex: 1 }}>
        {/* Header: Category / Host + Status */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
          <div
            onClick={(e) => {
              e.stopPropagation()
              if (onViewProfile) onViewProfile(lobby.handle)
            }}
            title={`View @${lobby.handle}'s Profile`}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              cursor: 'pointer',
            }}
          >
            <Avatar initials={lobby.avatar} size={36} />
            <div>
              <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--text-primary)' }}>
                {lobby.host}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                @{lobby.handle} · {lobby.time}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
            {lobby.isPinned && (
              <span
                style={{
                  fontSize: 10.5,
                  padding: '3px 8px',
                  borderRadius: 5,
                  background: 'var(--primary-light)',
                  border: '1px solid var(--primary-border)',
                  color: 'var(--primary-text)',
                  fontWeight: 700,
                  fontFamily: 'var(--font-mono)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                }}
              >
                Pinned
              </span>
            )}
            <StatusBadge status={lobby.status} />
          </div>
        </div>

        {/* Category + Title + Description */}
        <div>
          {lobby.category && (
            <div
              style={{
                fontSize: 10.5,
                fontWeight: 700,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: 'var(--primary-text)',
                marginBottom: 4,
              }}
            >
              {lobby.category}
            </div>
          )}
          <div
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 400,
              fontSize: 22,
              color: 'var(--text-primary)',
              marginBottom: 6,
              lineHeight: 1.15,
            }}
          >
            {lobby.title}
          </div>
          <div
            style={{
              fontSize: 13.5,
              color: 'var(--text-secondary)',
              lineHeight: 1.55,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {lobby.description}
          </div>
        </div>

        {/* Tags & Match Score */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
          {lobby.tags?.map((t) => (
            <Tag key={t} t={t} small />
          ))}
          {lobby.matchScore != null && (
            <span
              className="tabular-nums"
              style={{
                padding: '2px 8px',
                borderRadius: 5,
                background: 'var(--primary-light)',
                border: '1px solid var(--primary-border)',
                color: 'var(--primary-text)',
                fontSize: 11,
                fontWeight: 700,
                fontFamily: 'var(--font-mono)',
              }}
            >
              {lobby.matchScore}% match
            </span>
          )}
        </div>

        {/* Punched Slot Capacity */}
        <div style={{ marginTop: 'auto', paddingTop: 4 }}>
          <CapacityBar joined={lobby.joined} max={lobby.max} />
        </div>
      </div>

      {/* Perforated Tear-Off Action Stub */}
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          borderTop: '1.5px dashed var(--border-ink)',
          padding: '12px 20px 14px',
          background: 'var(--bg-surface-alt)',
        }}
      >
        {isHost ? (
          <div style={{ display: 'flex', gap: 8, width: '100%' }}>
            <Button v="primary" sm full onClick={() => onOpenChat && onOpenChat(lobby.id)}>
              Open Squad Chat
            </Button>
            {(lobby.pending || 0) > 0 && onReviewApplicants && (
              <button
                onClick={() => onReviewApplicants(lobby.id, lobby.title)}
                className="tabular-nums"
                style={{
                  padding: '8px 12px',
                  borderRadius: 7,
                  background: 'var(--warning-bg)',
                  color: 'var(--warning)',
                  border: '1px solid var(--warning-border)',
                  fontSize: 12.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                {lobby.pending} Pending
              </button>
            )}
          </div>
        ) : isAccepted ? (
          <button
            onClick={() => onOpenChat && onOpenChat(lobby.id)}
            style={{
              width: '100%',
              padding: '9px 14px',
              borderRadius: 7,
              background: 'var(--verified-bg)',
              color: 'var(--verified-ink)',
              border: '1px solid var(--verified-border)',
              fontSize: 13.5,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Admitted · Open Squad Chat
          </button>
        ) : applied ? (
          <div style={{ display: 'flex', gap: 8, width: '100%' }}>
            <div
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '8px 10px',
                background: 'var(--warning-bg)',
                border: '1px solid var(--warning-border)',
                borderRadius: 7,
                color: 'var(--warning)',
                fontSize: 12.5,
                fontWeight: 700,
              }}
            >
              Pitch Pending Review
            </div>
            {onCancelApplication && (
              <Button
                v="bad"
                sm
                onClick={(e) => {
                  e.stopPropagation()
                  onCancelApplication(lobby.id)
                }}
                title="Cancel your pitch request"
              >
                Cancel
              </Button>
            )}
          </div>
        ) : lobby.status === 'Open' ? (
          <Button v="primary" sm full onClick={() => onApply(lobby.id)}>
            Send Pitch to Join
          </Button>
        ) : (
          <Button v="line" sm full disabled>
            {isFull ? 'Squad Full' : 'Lobby Closed'}
          </Button>
        )}
      </div>
    </div>
  )
}
