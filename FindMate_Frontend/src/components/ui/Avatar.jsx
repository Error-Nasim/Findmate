import { useState } from 'react'

const AVATAR_COLORS = {
  AC: '#0856C8',
  AN: '#14151B',
  RB: '#3E8112',
  AI: '#9A4A12',
  NV: '#0F5C66',
  MJ: '#6B3447',
  PR: '#0856C8',
  ET: '#2B3A67',
  ZK: '#0F5C66',
  JR: '#3E8112',
  SO: '#9A4A12',
  RD: '#14151B',
  ME: '#0856C8',
}

const FALLBACK_PALETTE = ['#0856C8', '#14151B', '#3E8112', '#0F5C66', '#9A4A12', '#2B3A67', '#6B3447']

function getColor(initials) {
  if (AVATAR_COLORS[initials]) return AVATAR_COLORS[initials]
  const idx = ((initials?.charCodeAt(0) || 0) + (initials?.charCodeAt(1) || 0)) % FALLBACK_PALETTE.length
  return FALLBACK_PALETTE[idx]
}

export default function Avatar({ initials = 'ME', size = 36 }) {
  const [imgError, setImgError] = useState(false)
  const isUrl = Boolean(
    initials &&
      typeof initials === 'string' &&
      (initials.startsWith('http://') || initials.startsWith('https://') || initials.startsWith('data:image/'))
  )

  if (isUrl && !imgError) {
    return (
      <img
        src={initials}
        alt="Avatar"
        onError={() => setImgError(true)}
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          objectFit: 'cover',
          flexShrink: 0,
          position: 'relative',
          zIndex: 2,
          border: '1.5px solid var(--border-ink)',
        }}
      />
    )
  }

  const cleanText = initials && initials.length > 3 ? initials.substring(0, 2).toUpperCase() : initials || 'ME'
  const bg = getColor(cleanText)

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: bg,
        color: '#FFFFFF',
        border: '1.5px solid var(--border-ink)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: Math.max(10, Math.round(size * 0.35)),
        fontWeight: 700,
        fontFamily: 'var(--font-mono)',
        letterSpacing: '0.02em',
        flexShrink: 0,
        position: 'relative',
        zIndex: 2,
      }}
    >
      {cleanText}
    </div>
  )
}
