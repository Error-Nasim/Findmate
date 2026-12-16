import { useState, useMemo } from "react";
import Avatar from "../ui/Avatar.jsx";
import Button from "../ui/Button.jsx";
import StatusBadge from "../ui/StatusBadge.jsx";

export default function LobbiesTab({
  lobbies,
  categoryColors,
  onTogglePinLobby,
  onForceCompleteLobby,
  onDeleteLobby,
  setInspectingLobby,
  setConfirmModalData,
}) {
  const [lobbySearch, setLobbySearch] = useState("");
  const [lobbyCategoryFilter, setLobbyCategoryFilter] = useState("all");
  const [lobbyStatusFilter, setLobbyStatusFilter] = useState("running");

  const filteredLobbies = useMemo(() => {
    return lobbies.filter((l) => {
      const matchesCat =
        lobbyCategoryFilter === "all" || l.category === lobbyCategoryFilter;
      const matchesStatus =
        lobbyStatusFilter === "all"
          ? true
          : lobbyStatusFilter === "running"
            ? l.status === "Open" ||
              l.status === "Full" ||
              l.status === "In Progress"
            : lobbyStatusFilter === "finalized"
              ? l.status === "Completed" || l.status === "Closed"
              : l.status === lobbyStatusFilter;

      const query = lobbySearch.toLowerCase();
      const matchesSearch =
        !query ||
        l.title.toLowerCase().includes(query) ||
        l.host.toLowerCase().includes(query) ||
        l.handle.toLowerCase().includes(query) ||
        (l.tags && l.tags.some((t) => t.toLowerCase().includes(query)));

      return matchesCat && matchesStatus && matchesSearch;
    });
  }, [lobbies, lobbyCategoryFilter, lobbyStatusFilter, lobbySearch]);

  return (
    <div>
      {/* Filter Bar */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
          marginBottom: 20,
        }}
      >
        <div
          style={{
            display: "flex",
            gap: 10,
            flexWrap: "wrap",
            flex: "1 1 320px",
          }}
        >
          <div style={{ position: "relative", flex: "1 1 240px" }}>
            <input
              value={lobbySearch}
              onChange={(e) => setLobbySearch(e.target.value)}
              placeholder="Search by title, host @handle, or tags…"
              style={{
                width: "100%",
                padding: "9px 12px 9px 34px",
                background: "var(--bg-input)",
                border: "1px solid var(--border-subtle)",
                borderRadius: 10,
                fontSize: 13,
                color: "var(--text-primary)",
              }}
            />
            <span
              style={{
                position: "absolute",
                left: 10,
                top: "50%",
                transform: "translateY(-50%)",
                fontSize: 13,
              }}
            >
              🔍
            </span>
          </div>

          <select
            value={lobbyCategoryFilter}
            onChange={(e) => setLobbyCategoryFilter(e.target.value)}
            style={{
              padding: "8px 12px",
              background: "var(--bg-input)",
              border: "1px solid var(--border-subtle)",
              borderRadius: 10,
              fontSize: 13,
              color: "var(--text-primary)",
              fontWeight: 600,
            }}
          >
            <option value="all">All Domains</option>
            <option value="Gaming">Gaming</option>
            <option value="Coding">Coding</option>
            <option value="Sports">Sports</option>
            <option value="Study">Study</option>
            <option value="Fitness">Fitness</option>
            <option value="Music">Music</option>
          </select>

          <select
            value={lobbyStatusFilter}
            onChange={(e) => setLobbyStatusFilter(e.target.value)}
            style={{
              padding: "8px 12px",
              background: "var(--bg-input)",
              border: "1px solid var(--border-subtle)",
              borderRadius: 10,
              fontSize: 13,
              color: "var(--text-primary)",
              fontWeight: 600,
            }}
          >
            <option value="running">🟢 Running Lobbies (Default)</option>
            <option value="finalized">🔒 Completed & Closed</option>
            <option value="all">🌐 All Statuses</option>
            <option value="Open">Open Only</option>
            <option value="Full">Full Only</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed Only</option>
            <option value="Closed">Closed Only</option>
          </select>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
            {[
              {
                id: "running",
                label: "🟢 Running",
                count: lobbies.filter(
                  (l) =>
                    l.status === "Open" ||
                    l.status === "Full" ||
                    l.status === "In Progress"
                ).length,
              },
              {
                id: "finalized",
                label: "🔒 Completed & Closed",
                count: lobbies.filter(
                  (l) => l.status === "Completed" || l.status === "Closed"
                ).length,
              },
              { id: "all", label: "🌐 All", count: lobbies.length },
            ].map((pill) => (
              <button
                key={pill.id}
                onClick={() => setLobbyStatusFilter(pill.id)}
                style={{
                  padding: "4px 10px",
                  borderRadius: 14,
                  border: `1px solid ${lobbyStatusFilter === pill.id ? "#0856C8" : "var(--border-subtle)"}`,
                  background:
                    lobbyStatusFilter === pill.id
                      ? "var(--primary-light)"
                      : "var(--bg-surface)",
                  color:
                    lobbyStatusFilter === pill.id
                      ? "var(--primary-text)"
                      : "var(--text-muted)",
                  fontSize: 11,
                  fontWeight: 700,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 4,
                  transition: "all 0.15s ease",
                }}
              >
                <span>{pill.label}</span>
                <span style={{ fontSize: 10, opacity: 0.85 }}>
                  ({pill.count})
                </span>
              </button>
            ))}
          </div>

          <div
            style={{
              fontSize: 13,
              color: "var(--text-muted)",
              fontWeight: 700,
            }}
          >
            Showing {filteredLobbies.length} of {lobbies.length} lobbies
          </div>
        </div>
      </div>

      {/* Lobbies Table */}
      <div
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border-subtle)",
          borderRadius: 16,
          overflow: "hidden",
          boxShadow: "var(--card-shadow)",
        }}
      >
        <div
          style={{
            overflowX: "auto",
            width: "100%",
            WebkitOverflowScrolling: "touch",
          }}
        >
          <table
            style={{
              width: "100%",
              minWidth: 960,
              borderCollapse: "collapse",
              textAlign: "left",
              fontSize: 13,
            }}
          >
            <thead>
              <tr
                style={{
                  background: "var(--bg-surface-alt)",
                  borderBottom: "1px solid var(--border-subtle)",
                  color: "var(--text-muted)",
                  fontSize: 11,
                  fontWeight: 800,
                  letterSpacing: "0.05em",
                }}
              >
                <th style={{ padding: "14px 18px", minWidth: 180 }}>
                  LOBBY TITLE
                </th>
                <th style={{ padding: "14px 14px", minWidth: 110 }}>HOST</th>
                <th style={{ padding: "14px 14px", minWidth: 90 }}>DOMAIN</th>
                <th style={{ padding: "14px 14px", minWidth: 100 }}>
                  CAPACITY
                </th>
                <th style={{ padding: "14px 14px", minWidth: 85 }}>STATUS</th>
                <th
                  style={{
                    padding: "14px 18px",
                    textAlign: "right",
                    minWidth: 250,
                  }}
                >
                  ADMIN ACTIONS
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredLobbies.map((l) => {
                const isPinned = Boolean(l.isPinned);
                const color = categoryColors[l.category] || "#0856C8";

                return (
                  <tr
                    key={l.id}
                    style={{
                      borderBottom: "1px solid var(--border-subtle)",
                      background: isPinned
                        ? "rgba(8, 86, 200, 0.05)"
                        : "transparent",
                    }}
                  >
                    <td style={{ padding: "14px 18px" }}>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                        }}
                      >
                        {isPinned && (
                          <span title="Pinned to top of feed">📌</span>
                        )}
                        <div>
                          <div
                            style={{
                              fontWeight: 800,
                              color: "var(--text-primary)",
                            }}
                          >
                            {l.title}
                          </div>
                          <div
                            style={{
                              display: "flex",
                              gap: 4,
                              marginTop: 4,
                              flexWrap: "wrap",
                            }}
                          >
                            {(l.tags || []).slice(0, 3).map((t) => (
                              <span
                                key={t}
                                style={{
                                  fontSize: 10,
                                  color: "var(--primary-text)",
                                  background: "var(--primary-light)",
                                  padding: "1px 6px",
                                  borderRadius: 10,
                                  fontWeight: 700,
                                }}
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td style={{ padding: "14px 14px" }}>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                        }}
                      >
                        <Avatar initials={l.avatar || "U"} size={26} />
                        <div>
                          <div
                            style={{
                              fontWeight: 700,
                              color: "var(--text-primary)",
                              fontSize: 12,
                            }}
                          >
                            {l.host}
                          </div>
                          <div
                            style={{ fontSize: 11, color: "var(--text-muted)" }}
                          >
                            @{l.handle}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td style={{ padding: "14px 14px" }}>
                      <span
                        style={{
                          padding: "3px 8px",
                          borderRadius: 12,
                          fontSize: 11,
                          fontWeight: 800,
                          background: `${color}18`,
                          color: color,
                        }}
                      >
                        {l.category}
                      </span>
                    </td>

                    <td style={{ padding: "14px 14px" }}>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                        }}
                      >
                        <div
                          style={{
                            width: 50,
                            height: 6,
                            background: "var(--bg-surface-alt)",
                            borderRadius: 3,
                            overflow: "hidden",
                          }}
                        >
                          <div
                            style={{
                              width: `${Math.min(100, ((l.joined || 1) / (l.max || 4)) * 100)}%`,
                              height: "100%",
                              background:
                                l.joined >= l.max ? "#10B981" : "var(--primary)",
                              borderRadius: 3,
                            }}
                          />
                        </div>
                        <span
                          style={{
                            fontSize: 12,
                            fontWeight: 700,
                            color: "var(--text-secondary)",
                          }}
                        >
                          {l.joined}/{l.max}
                        </span>
                      </div>
                    </td>

                    <td style={{ padding: "14px 14px" }}>
                      <StatusBadge status={l.status || "Open"} />
                    </td>

                    <td
                      style={{
                        padding: "12px 18px",
                        textAlign: "right",
                        whiteSpace: "nowrap",
                      }}
                    >
                      <div
                        style={{
                          display: "inline-flex",
                          gap: 6,
                          alignItems: "center",
                          justifyContent: "flex-end",
                          flexWrap: "nowrap",
                        }}
                      >
                        <Button
                          v="line"
                          sm
                          style={{ padding: "6px 11px", fontSize: 12 }}
                          onClick={() => setInspectingLobby(l)}
                        >
                          Inspect Squad
                        </Button>

                        <Button
                          v="ghost"
                          sm
                          style={{ padding: "6px 10px", fontSize: 12 }}
                          onClick={() => {
                            if (onTogglePinLobby) onTogglePinLobby(l.id);
                          }}
                          title={
                            isPinned ? "Unpin lobby" : "Pin lobby to top of feed"
                          }
                        >
                          {isPinned ? "Unpin" : "Pin"}
                        </Button>

                        {l.status !== "Completed" && (
                          <Button
                            v="ghost"
                            sm
                            style={{ padding: "6px 10px", fontSize: 12 }}
                            onClick={() => {
                              if (onForceCompleteLobby)
                                onForceCompleteLobby(l.id);
                            }}
                          >
                            Mark Done
                          </Button>
                        )}

                        <Button
                          v="bad"
                          sm
                          style={{ padding: "6px 10px", fontSize: 12 }}
                          onClick={() => {
                            setConfirmModalData({
                              title: `Delete Lobby "${l.title}"?`,
                              message:
                                "This will permanently remove the lobby from the feed and clear its squad chat.",
                              confirmText: "Delete Lobby",
                              isDanger: true,
                              onConfirm: () => {
                                if (onDeleteLobby) onDeleteLobby(l.id, l.title);
                                setConfirmModalData(null);
                              },
                            });
                          }}
                        >
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
