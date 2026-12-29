export default function ProfileStatsGrid({
  displayedUser,
  runningLobbies,
  ratingData,
  mobile,
}) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: mobile ? "repeat(2, 1fr)" : "repeat(4, 1fr)",
        gap: 12,
        padding: 16,
        background: "var(--bg-surface-alt)",
        border: "1px solid var(--border-subtle)",
        borderRadius: 16,
        marginBottom: 24,
      }}
    >
      {/* Stat 1: Running Right Now */}
      <div
        style={{
          textAlign: "center",
          padding: "8px 4px",
          borderRight: mobile ? "none" : "1px solid var(--border-subtle)",
        }}
      >
        <div
          style={{
            fontSize: 11,
            color: "var(--text-muted)",
            letterSpacing: "0.06em",
            fontWeight: 700,
            marginBottom: 6,
          }}
        >
          RUNNING NOW
        </div>
        <div
          style={{
            fontSize: 22,
            fontWeight: 900,
            color:
              runningLobbies.length > 0 ? "#10B981" : "var(--text-primary)",
            fontFamily: "var(--font-mono)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
          }}
        >
          {runningLobbies.length > 0 && (
            <span
              className="pulse-dot"
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: "#10B981",
                display: "inline-block",
              }}
            />
          )}
          {runningLobbies.length}{" "}
          {runningLobbies.length === 1 ? "Lobby" : "Lobbies"}
        </div>
        <div style={{ fontSize: 11, color: "var(--text-faint)", marginTop: 2 }}>
          {runningLobbies.length > 0 ? "Active & hosting" : "Idle right now"}
        </div>
      </div>

      {/* Stat 2: Rooms Joined */}
      <div
        style={{
          textAlign: "center",
          padding: "8px 4px",
          borderRight: mobile ? "none" : "1px solid var(--border-subtle)",
        }}
      >
        <div
          style={{
            fontSize: 11,
            color: "var(--text-muted)",
            letterSpacing: "0.06em",
            fontWeight: 700,
            marginBottom: 6,
          }}
        >
          ROOMS JOINED
        </div>
        <div
          style={{
            fontSize: 22,
            fontWeight: 900,
            color: "var(--text-primary)",
            fontFamily: "var(--font-mono)",
          }}
        >
          {displayedUser.roomsJoined ?? 18}
        </div>
        <div style={{ fontSize: 11, color: "var(--text-faint)", marginTop: 2 }}>
          Total team-ups
        </div>
      </div>

      {/* Stat 3: Completed */}
      <div
        style={{
          textAlign: "center",
          padding: "8px 4px",
          borderRight: mobile ? "none" : "1px solid var(--border-subtle)",
        }}
      >
        <div
          style={{
            fontSize: 11,
            color: "var(--text-muted)",
            letterSpacing: "0.06em",
            fontWeight: 700,
            marginBottom: 6,
          }}
        >
          COMPLETED
        </div>
        <div
          style={{
            fontSize: 22,
            fontWeight: 900,
            color: "#0856C8",
            fontFamily: "var(--font-mono)",
          }}
        >
          {displayedUser.roomsCompleted ?? 16}
        </div>
        <div
          style={{
            fontSize: 11,
            color: "#10B981",
            fontWeight: 700,
            marginTop: 2,
          }}
        >
          {displayedUser.roomsJoined
            ? `${Math.round(((displayedUser.roomsCompleted ?? 16) / displayedUser.roomsJoined) * 100)}% rate`
            : "92% rate"}
        </div>
      </div>

      {/* Stat 4: User Rating */}
      <div style={{ textAlign: "center", padding: "8px 4px" }}>
        <div
          style={{
            fontSize: 11,
            color: "var(--text-muted)",
            letterSpacing: "0.06em",
            fontWeight: 700,
            marginBottom: 6,
          }}
        >
          USER RATING
        </div>
        <div
          style={{
            fontSize: 22,
            fontWeight: 900,
            color: "#F59E0B",
            fontFamily: "var(--font-mono)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 4,
          }}
        >
          <span>★</span>
          <span>{ratingData.count > 0 ? ratingData.average : "5.0"}</span>
        </div>
        <div style={{ fontSize: 11, color: "var(--text-faint)", marginTop: 2 }}>
          {ratingData.count > 0
            ? `${ratingData.count} review${ratingData.count > 1 ? "s" : ""}`
            : "New teammate"}
        </div>
      </div>
    </div>
  );
}
