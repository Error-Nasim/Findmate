export default function Tag({ t, small = false }) {
  return (
    <span
      style={{
        padding: small ? '2px 7px' : '3px 9px',
        borderRadius: 5,
        background: 'transparent',
        color: 'var(--text-secondary)',
        border: '1px solid var(--text-faint)',
        fontSize: small ? 11 : 12,
        fontWeight: 500,
        fontFamily: 'var(--font-sans)',
        whiteSpace: 'nowrap',
        display: 'inline-block',
        lineHeight: 1.35,
      }}
    >
      {t}
    </span>
  )
}
