export default function CapacityBar({ joined = 0, max = 4 }) {
  const safeMax = Math.max(Number(max) || 1, 1)
  const safeJoined = Math.min(Math.max(Number(joined) || 0, 0), safeMax)
  const isFull = safeJoined >= safeMax
  const pct = Math.min((safeJoined / safeMax) * 100, 100)
  const openSlots = Math.max(safeMax - safeJoined, 0)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <span
          style={{
            fontSize: 10.5,
            color: isFull ? 'var(--danger)' : 'var(--verified-ink)',
            fontWeight: 700,
            letterSpacing: '0.05em',
            textTransform: 'uppercase',
          }}
        >
          {isFull ? 'SQUAD FULL' : `${openSlots} ${openSlots === 1 ? 'SLOT' : 'SLOTS'} OPEN`}
        </span>
        <span
          className="tabular-nums"
          style={{
            fontSize: 12,
            fontFamily: 'var(--font-mono)',
            fontWeight: 700,
            color: 'var(--text-primary)',
          }}
        >
          {safeJoined}/{safeMax}
        </span>
      </div>

      {safeMax <= 10 ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
          {Array.from({ length: safeMax }).map((_, idx) => {
            const filled = idx < safeJoined
            return (
              <span
                key={idx}
                style={{
                  width: 11,
                  height: 11,
                  borderRadius: '50%',
                  background: filled ? 'var(--text-primary)' : 'transparent',
                  border: filled ? '1.5px solid var(--text-primary)' : '2px solid var(--verified)',
                  display: 'inline-block',
                }}
              />
            )
          })}
        </div>
      ) : (
        <div
          style={{
            height: 6,
            borderRadius: 3,
            background: 'var(--bg-surface-alt)',
            border: '1px solid var(--border-subtle)',
            overflow: 'hidden',
          }}
        >
          <div
            className="progress-bar"
            style={{
              height: '100%',
              width: `${pct}%`,
              background: isFull ? 'var(--danger)' : 'var(--verified)',
            }}
          />
        </div>
      )}
    </div>
  )
}
