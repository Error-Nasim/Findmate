export default function StatusBadge({ status = 'Open' }) {
  const configs = {
    Open: { color: 'var(--verified-ink)', bg: 'var(--verified-bg)', border: 'var(--verified-border)', dot: true },
    Full: { color: 'var(--danger)', bg: 'var(--danger-bg)', border: 'var(--danger-border)', dot: false },
    Completed: { color: 'var(--primary-text)', bg: 'var(--primary-light)', border: 'var(--primary-border)', dot: false },
    Closed: { color: 'var(--text-muted)', bg: 'var(--bg-surface-alt)', border: 'var(--border-subtle)', dot: false },
  }

  const config = configs[status] || configs.Open

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        padding: '3px 9px',
        borderRadius: 5,
        background: config.bg,
        border: `1px solid ${config.border}`,
        color: config.color,
        fontSize: 10.5,
        fontWeight: 700,
        fontFamily: 'var(--font-mono)',
        letterSpacing: '0.06em',
        textTransform: 'uppercase',
      }}
    >
      {config.dot && (
        <span
          className="pulse-dot"
          style={{
            width: 6,
            height: 6,
            borderRadius: '50%',
            background: config.color,
            display: 'inline-block',
          }}
        />
      )}
      {status}
    </span>
  )
}
