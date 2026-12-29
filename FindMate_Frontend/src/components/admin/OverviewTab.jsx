import Button from "../ui/Button.jsx";

export default function OverviewTab({
  metrics,
  lobbies,
  auditLogs,
  categoryColors,
  onInspectModerationQueue,
  onViewAuditLogs,
}) {
  return (
    <div>
      {/* Urgent Alert Banner if pending reports */}
      {metrics.pendingReports > 0 && (
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "16px 20px",
            background: "rgba(239, 68, 68, 0.08)",
            border: "1px solid rgba(239, 68, 68, 0.3)",
            borderRadius: 14,
            marginBottom: 24,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <span style={{ fontSize: 24 }}>🚨</span>
            <div>
              <h4
                style={{
                  margin: 0,
                  fontSize: 15,
                  fontWeight: 800,
                  color: "#EF4444",
                }}
              >
                {metrics.pendingReports} Unresolved Incident
                {metrics.pendingReports > 1 ? "s" : ""}
              </h4>
              <p
                style={{
                  margin: "2px 0 0",
                  fontSize: 13,
                  color: "var(--text-muted)",
                }}
              >
                Community members have flagged potentially fraudulent lobbies or
                toxic behavior.
              </p>
            </div>
          </div>
          <Button v="bad" sm onClick={onInspectModerationQueue}>
            Inspect Queue →
          </Button>
        </div>
      )}

      {/* 4 Top KPI Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: 18,
          marginBottom: 28,
        }}
      >
        <div
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border-subtle)",
            borderRadius: 16,
            padding: "20px 22px",
            boxShadow: "var(--card-shadow)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 10,
            }}
          >
            <span
              style={{
                fontSize: 13,
                fontWeight: 700,
                color: "var(--text-muted)",
              }}
            >
              COMMUNITY MEMBERS
            </span>
            <span style={{ fontSize: 20 }}>👥</span>
          </div>
          <div
            style={{
              fontSize: 32,
              fontWeight: 900,
              color: "var(--text-primary)",
              letterSpacing: "-0.02em",
            }}
          >
            {metrics.totalUsers}
          </div>
          <div
            style={{
              display: "flex",
              gap: 8,
              marginTop: 8,
              fontSize: 12,
              color: "var(--text-muted)",
            }}
          >
            <span style={{ color: "#10B981", fontWeight: 700 }}>
              ● {metrics.activeUsers} Active
            </span>
            <span>•</span>
            <span
              style={{
                color: metrics.bannedUsers > 0 ? "#EF4444" : "var(--text-muted)",
                fontWeight: 700,
              }}
            >
              ● {metrics.bannedUsers} Banned
            </span>
            <span>•</span>
            <span style={{ color: "#0856C8", fontWeight: 700 }}>
              {metrics.adminUsers} Admins
            </span>
          </div>
        </div>

        <div
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border-subtle)",
            borderRadius: 16,
            padding: "20px 22px",
            boxShadow: "var(--card-shadow)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 10,
            }}
          >
            <span
              style={{
                fontSize: 13,
                fontWeight: 700,
                color: "var(--text-muted)",
              }}
            >
              ACTIVE LOBBIES
            </span>
            <span style={{ fontSize: 20 }}>🎮</span>
          </div>
          <div
            style={{
              fontSize: 32,
              fontWeight: 900,
              color: "var(--text-primary)",
              letterSpacing: "-0.02em",
            }}
          >
            {metrics.openLobbies}
          </div>
          <div
            style={{
              display: "flex",
              gap: 8,
              marginTop: 8,
              fontSize: 12,
              color: "var(--text-muted)",
            }}
          >
            <span style={{ color: "#0856C8", fontWeight: 700 }}>
              {metrics.totalLobbies} Total Hosted
            </span>
            <span>•</span>
            <span style={{ color: "#10B981", fontWeight: 700 }}>
              {metrics.completedLobbies} Completed
            </span>
          </div>
        </div>

        <div
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border-subtle)",
            borderRadius: 16,
            padding: "20px 22px",
            boxShadow: "var(--card-shadow)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 10,
            }}
          >
            <span
              style={{
                fontSize: 13,
                fontWeight: 700,
                color: "var(--text-muted)",
              }}
            >
              COMPLETION RATE
            </span>
            <span style={{ fontSize: 20 }}>🎯</span>
          </div>
          <div
            style={{
              fontSize: 32,
              fontWeight: 900,
              color: "#10B981",
              letterSpacing: "-0.02em",
            }}
          >
            {metrics.completionRate}%
          </div>
          <div style={{ marginTop: 8, fontSize: 12, color: "var(--text-muted)" }}>
            {metrics.totalRoomsCompleted} of {metrics.totalRoomsJoined} team-up
            sessions finished successfully
          </div>
        </div>

        <div
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border-subtle)",
            borderRadius: 16,
            padding: "20px 22px",
            boxShadow: "var(--card-shadow)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 10,
            }}
          >
            <span
              style={{
                fontSize: 13,
                fontWeight: 700,
                color: "var(--text-muted)",
              }}
            >
              AVG RELIABILITY
            </span>
            <span style={{ fontSize: 20 }}>⭐</span>
          </div>
          <div
            style={{
              fontSize: 32,
              fontWeight: 900,
              color: "#0856C8",
              letterSpacing: "-0.02em",
            }}
          >
            {metrics.avgReliability}%
          </div>
          <div style={{ marginTop: 8, fontSize: 12, color: "var(--text-muted)" }}>
            Healthy community standing based on punctual attendance
          </div>
        </div>
      </div>

      {/* Platform Distribution & Live Activity */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))",
          gap: 24,
        }}
      >
        {/* Left: Category Breakdown */}
        <div
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border-subtle)",
            borderRadius: 16,
            padding: 24,
            boxShadow: "var(--card-shadow)",
          }}
        >
          <h3
            style={{
              margin: "0 0 6px",
              fontSize: 17,
              fontWeight: 800,
              color: "var(--text-primary)",
            }}
          >
            Lobbies by Domain
          </h3>
          <p
            style={{
              margin: "0 0 20px",
              fontSize: 13,
              color: "var(--text-muted)",
            }}
          >
            Distribution of hosted team-ups across official categories
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {["Gaming", "Coding", "Sports", "Study", "Fitness", "Music"].map(
              (cat) => {
                const count = lobbies.filter((l) => l.category === cat).length;
                const pct =
                  lobbies.length > 0
                    ? Math.round((count / lobbies.length) * 100)
                    : 0;
                const color = categoryColors[cat] || "#0856C8";
                return (
                  <div key={cat}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: 13,
                        marginBottom: 6,
                        fontWeight: 700,
                      }}
                    >
                      <span style={{ color: "var(--text-primary)" }}>{cat}</span>
                      <span style={{ color: "var(--text-muted)" }}>
                        {count} lobbies ({pct}%)
                      </span>
                    </div>
                    <div
                      style={{
                        width: "100%",
                        height: 8,
                        background: "var(--bg-surface-alt)",
                        borderRadius: 4,
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${pct}%`,
                          height: "100%",
                          background: color,
                          borderRadius: 4,
                          transition: "width 0.4s ease",
                        }}
                      />
                    </div>
                  </div>
                );
              }
            )}
          </div>
        </div>

        {/* Right: Recent Audit & Activity Feed */}
        <div
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border-subtle)",
            borderRadius: 16,
            padding: 24,
            boxShadow: "var(--card-shadow)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 6,
            }}
          >
            <h3
              style={{
                margin: 0,
                fontSize: 17,
                fontWeight: 800,
                color: "var(--text-primary)",
              }}
            >
              Recent Admin Operations
            </h3>
            <button
              onClick={onViewAuditLogs}
              style={{
                background: "none",
                border: "none",
                color: "var(--primary-text)",
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              View All ({auditLogs.length}) →
            </button>
          </div>
          <p
            style={{
              margin: "0 0 16px",
              fontSize: 13,
              color: "var(--text-muted)",
            }}
          >
            Live immutable trail of administrative actions
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {auditLogs.slice(0, 5).map((log) => (
              <div
                key={log.id}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 12,
                  padding: "10px 12px",
                  background: "var(--bg-surface-alt)",
                  border: "1px solid var(--border-subtle)",
                  borderRadius: 10,
                  fontSize: 13,
                }}
              >
                <span style={{ fontSize: 16, marginTop: 1 }}>
                  {log.action.includes("BAN")
                    ? "🚫"
                    : log.action.includes("DELETE")
                      ? "🗑️"
                      : log.action.includes("REPORT")
                        ? "🛡️"
                        : log.action.includes("TAG")
                          ? "🏷️"
                          : "📢"}
                </span>
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginBottom: 2,
                    }}
                  >
                    <span
                      style={{
                        fontWeight: 800,
                        color: "var(--text-primary)",
                        fontSize: 12,
                      }}
                    >
                      {log.action}
                    </span>
                    <span style={{ fontSize: 11, color: "var(--text-faint)" }}>
                      {log.timestamp}
                    </span>
                  </div>
                  <div style={{ color: "var(--text-secondary)", fontSize: 12 }}>
                    Target: <strong>{log.target}</strong>
                  </div>
                  <div
                    style={{
                      color: "var(--text-muted)",
                      fontSize: 11,
                      marginTop: 2,
                    }}
                  >
                    {log.details}
                  </div>
                </div>
              </div>
            ))}

            {auditLogs.length === 0 && (
              <div
                style={{
                  textAlign: "center",
                  padding: "30px 20px",
                  color: "var(--text-muted)",
                  fontSize: 13,
                }}
              >
                No audit logs recorded yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
