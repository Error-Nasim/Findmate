import { useEffect } from 'react'

export default function Toast({ msg, message, onDone, onDismiss, type = 'success' }) {
  const text = msg || message
  const dismiss = onDone || onDismiss

  useEffect(() => {
    if (!dismiss) return
    const timer = setTimeout(dismiss, 3500)
    return () => clearTimeout(timer)
  }, [dismiss])

  if (!text) return null

  const dotColor =
    type === 'error'
      ? 'var(--danger)'
      : type === 'warning'
        ? 'var(--warning)'
        : type === 'info'
          ? 'var(--primary)'
          : 'var(--verified)'

  return (
    <div
      role="status"
      className="fade-in"
      style={{
        position: 'fixed',
        bottom: 74,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 9999,
        background: 'var(--text-primary)',
        border: '1.5px solid var(--border-ink)',
        borderRadius: 7,
        padding: '10px 18px',
        color: 'var(--bg-canvas)',
        fontSize: 13,
        fontWeight: 600,
        boxShadow: 'var(--card-shadow-hover)',
        pointerEvents: 'none',
        whiteSpace: 'nowrap',
        fontFamily: 'var(--font-sans)',
        display: 'flex',
        alignItems: 'center',
        gap: 9,
      }}
    >
      <span
        style={{
          width: 8,
          height: 8,
          borderRadius: '50%',
          background: dotColor,
          display: 'inline-block',
          flexShrink: 0,
        }}
      />
      <span>{text}</span>
    </div>
  )
}
