export default function Button({
  children,
  onClick,
  v = 'primary',
  full = false,
  sm = false,
  disabled = false,
  type = 'button',
  title,
  style = {},
  ...rest
}) {
  const base = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 7,
    cursor: disabled ? 'not-allowed' : 'pointer',
    fontFamily: 'var(--font-sans)',
    fontWeight: 600,
    fontSize: sm ? 13 : 14,
    padding: sm ? '7px 14px' : '10px 18px',
    width: full ? '100%' : 'auto',
    opacity: disabled ? 0.5 : 1,
    transition: 'background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease',
    whiteSpace: 'nowrap',
    border: 'none',
  }

  const variants = {
    primary: {
      background: 'var(--primary)',
      color: '#FFFFFF',
    },
    ghost: {
      background: 'var(--primary-light)',
      color: 'var(--primary-text)',
      border: '1px solid var(--primary-border)',
    },
    line: {
      background: 'transparent',
      color: 'var(--text-primary)',
      border: '1.5px solid var(--border-ink)',
    },
    bad: {
      background: 'var(--danger-bg)',
      color: 'var(--danger)',
      border: '1px solid var(--danger-border)',
    },
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      title={title}
      style={{ ...base, ...(variants[v] || variants.primary), ...style }}
      {...rest}
      onMouseEnter={(e) => {
        if (disabled) return
        if (v === 'primary') e.currentTarget.style.background = 'var(--primary-hover)'
        if (v === 'ghost') e.currentTarget.style.borderColor = 'var(--primary)'
        if (v === 'line') e.currentTarget.style.background = 'var(--bg-surface-alt)'
        if (v === 'bad') e.currentTarget.style.opacity = '0.88'
      }}
      onMouseLeave={(e) => {
        if (disabled) return
        if (v === 'primary') e.currentTarget.style.background = 'var(--primary)'
        if (v === 'ghost') e.currentTarget.style.borderColor = 'var(--primary-border)'
        if (v === 'line') e.currentTarget.style.background = 'transparent'
        if (v === 'bad') e.currentTarget.style.opacity = '1'
      }}
    >
      {children}
    </button>
  )
}
