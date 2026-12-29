import { useNavigate } from "react-router-dom";
import Button from "../ui/Button.jsx";
import CapacityBar from "../ui/CapacityBar.jsx";
import StatusBadge from "../ui/StatusBadge.jsx";

export default function ProfileLobbiesSection({
  runningLobbies,
  pastLobbies,
  displayedUser,
  isSelf,
  onSelectLobby,
}) {
  const navigate = useNavigate();

  const handleViewLobby = (lobby) => {
    if (onSelectLobby) onSelectLobby(lobby);
    else navigate(`/lobby/${lobby.id}`);
  };

  return (
    <>
      {/* ── ACTIVE LOBBIES RUNNING RIGHT NOW ── */}
      <div style={{ marginBottom: 28 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 12,
          }}
        >
          <div
            style={{
              fontSize: 12,
              fontWeight: 800,
              color: "var(--text-faint)",
              letterSpacing: "0.08em",
            }}
          >
            ACTIVE LOBBIES RUNNING NOW ({runningLobbies.length})
          </div>
          {runningLobbies.length > 0 && (
            <span
              style={{
                fontSize: 12,
                fontWeight: 700,
                color: "#10B981",
                display: "flex",
                alignItems: "center",
                gap: 5,
              }}
            >
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  background: "#10B981",
                  display: "inline-block",
                }}
              />
              Live LFG
            </span>
          )}
        </div>

        {runningLobbies.length === 0 ? (
          <div
            style={{
              padding: "24px 20px",
              background: "var(--bg-surface-alt)",
              border: "1px dashed var(--border-subtle)",
              borderRadius: 14,
              textAlign: "center",
              color: "var(--text-muted)",
              fontSize: 13,
            }}
          >
            {isSelf
              ? "You aren't hosting any active lobbies right now. Click 'Create Lobby' to start one!"
              : `@${displayedUser.handle} is not hosting any active lobbies right now.`}
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {runningLobbies.map((lobby) => (
              <div
                key={lobby.id}
                style={{
                  background: "var(--bg-surface-alt)",
                  border: "1px solid var(--border-subtle)",
                  borderRadius: 14,
                  padding: "16px 20px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: 14,
                  transition: "border-color 0.15s ease",
                }}
              >
                <div style={{ flex: 1, minWidth: 240 }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      marginBottom: 4,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 800,
                        padding: "2px 8px",
                        borderRadius: 6,
                        background: "var(--primary-light)",
                        color: "var(--primary-text)",
                      }}
                    >
                      {lobby.category}
                    </span>
                    <StatusBadge status={lobby.status} />
                    <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
                      📍 {lobby.location}
                    </span>
                  </div>
                  <div
                    style={{
                      fontSize: 15,
                      fontWeight: 800,
                      color: "var(--text-primary)",
                      marginBottom: 6,
                    }}
                  >
                    {lobby.title}
                  </div>
                  <div style={{ maxWidth: 220 }}>
                    <CapacityBar
                      joined={lobby.joined}
                      max={lobby.max}
                      color={lobby.color}
                    />
                  </div>
                </div>

                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <Button
                    v="primary"
                    sm
                    onClick={() => handleViewLobby(lobby)}
                  >
                    View Lobby →
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── ACTIVITY HISTORY & CLOSED SESSIONS ── */}
      <div style={{ marginBottom: 28 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 12,
          }}
        >
          <div
            style={{
              fontSize: 12,
              fontWeight: 800,
              color: "var(--text-faint)",
              letterSpacing: "0.08em",
            }}
          >
            ACTIVITY & PAST SESSIONS ({pastLobbies.length})
          </div>
        </div>

        {pastLobbies.length === 0 ? (
          <div
            style={{
              padding: "20px",
              background: "var(--bg-surface-alt)",
              border: "1px dashed var(--border-subtle)",
              borderRadius: 14,
              textAlign: "center",
              color: "var(--text-muted)",
              fontSize: 13,
            }}
          >
            {isSelf
              ? "You have no closed or archived sessions yet."
              : `@${displayedUser.handle} has no closed activity history yet.`}
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {pastLobbies.map((lobby) => (
              <div
                key={lobby.id}
                style={{
                  background: "var(--bg-surface-alt)",
                  border: "1px solid var(--border-subtle)",
                  borderRadius: 14,
                  padding: "16px 20px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: 14,
                  opacity: 0.88,
                }}
              >
                <div style={{ flex: 1, minWidth: 240 }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      marginBottom: 4,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 800,
                        padding: "2px 8px",
                        borderRadius: 6,
                        background: "var(--primary-light)",
                        color: "var(--primary-text)",
                      }}
                    >
                      {lobby.category}
                    </span>
                    <StatusBadge status={lobby.status} />
                    <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
                      📍 {lobby.location}
                    </span>
                  </div>
                  <div
                    style={{
                      fontSize: 15,
                      fontWeight: 800,
                      color: "var(--text-primary)",
                      marginBottom: 4,
                    }}
                  >
                    {lobby.title}
                  </div>
                  <div style={{ fontSize: 12, color: "var(--text-faint)" }}>
                    {lobby.joined}/{lobby.max} members · {lobby.time}
                  </div>
                </div>

                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <Button v="line" sm onClick={() => handleViewLobby(lobby)}>
                    View Lobby →
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
