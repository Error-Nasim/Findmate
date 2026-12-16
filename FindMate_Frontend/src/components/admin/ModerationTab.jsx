import { useState, useMemo } from "react";
import Button from "../ui/Button.jsx";

export default function ModerationTab({
  reports,
  lobbies,
  users,
  reportFilter,
  setReportFilter,
  onResolveReport,
  onDismissReport,
  onDeleteLobby,
  onBanUser,
  setInspectingLobby,
  setInspectingUser,
  setConfirmModalData,
  showToast,
}) {
  const [reportSearch, setReportSearch] = useState("");

  const filteredReports = useMemo(() => {
    return reports.filter((r) => {
      const status = r.status || "pending";
      const matchesFilter =
        reportFilter === "all" ||
        (reportFilter === "pending" && status === "pending") ||
        (reportFilter === "resolved" && status === "resolved") ||
        (reportFilter === "dismissed" && status === "dismissed");

      const query = reportSearch.toLowerCase();
      const matchesSearch =
        !query ||
        (r.name && r.name.toLowerCase().includes(query)) ||
        (r.reporter && r.reporter.toLowerCase().includes(query)) ||
        (r.reason && r.reason.toLowerCase().includes(query)) ||
        (r.details && r.details.toLowerCase().includes(query));

      return matchesFilter && matchesSearch;
    });
  }, [reports, reportFilter, reportSearch]);

  return (
    <div>
      {/* Header & Filter Controls */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 14,
          marginBottom: 20,
        }}
      >
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {[
            { id: "all", label: "All Incidents", count: reports.length },
            {
              id: "pending",
              label: "Pending",
              count: reports.filter((r) => r.status === "pending" || !r.status)
                .length,
              color: "#EF4444",
            },
            {
              id: "resolved",
              label: "Resolved",
              count: reports.filter((r) => r.status === "resolved").length,
              color: "#10B981",
            },
            {
              id: "dismissed",
              label: "Dismissed",
              count: reports.filter((r) => r.status === "dismissed").length,
              color: "var(--text-muted)",
            },
          ].map((f) => {
            const isSelected = reportFilter === f.id;
            return (
              <button
                key={f.id}
                onClick={() => setReportFilter(f.id)}
                style={{
                  padding: "7px 14px",
                  borderRadius: 20,
                  border: isSelected
                    ? "1px solid var(--primary)"
                    : "1px solid var(--border-subtle)",
                  background: isSelected
                    ? "var(--primary-light)"
                    : "var(--bg-card)",
                  color: isSelected
                    ? "var(--primary-text)"
                    : "var(--text-secondary)",
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <span>{f.label}</span>
                <span
                  style={{
                    padding: "1px 6px",
                    borderRadius: 10,
                    background: f.color ? f.color : "var(--border-strong)",
                    color: "#fff",
                    fontSize: 11,
                    fontWeight: 800,
                  }}
                >
                  {f.count}
                </span>
              </button>
            );
          })}
        </div>

        <div style={{ position: "relative", minWidth: 260 }}>
          <input
            value={reportSearch}
            onChange={(e) => setReportSearch(e.target.value)}
            placeholder="Search incident, reporter, reason…"
            style={{
              width: "100%",
              padding: "9px 12px 9px 32px",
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
      </div>

      {/* Reports Grid */}
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {filteredReports.length === 0 && (
          <div
            style={{
              textAlign: "center",
              padding: "60px 20px",
              background: "var(--bg-card)",
              border: "1px solid var(--border-subtle)",
              borderRadius: 16,
              color: "var(--text-muted)",
            }}
          >
            <div style={{ fontSize: 36, marginBottom: 8 }}>🛡️</div>
            <h3 style={{ margin: 0, color: "var(--text-primary)" }}>
              No Incidents in this View
            </h3>
            <p style={{ margin: "4px 0 0", fontSize: 13 }}>
              Everything in this category has been verified and cleared!
            </p>
          </div>
        )}

        {filteredReports.map((rep) => {
          const status = rep.status || "pending";
          const isPending = status === "pending";
          const isLobby = rep.type === "lobby" || rep.targetType === "lobby";

          return (
            <div
              key={rep.id}
              style={{
                background: "var(--bg-card)",
                border: isPending
                  ? "1px solid rgba(239, 68, 68, 0.3)"
                  : "1px solid var(--border-subtle)",
                borderRadius: 14,
                padding: 20,
                boxShadow: "var(--card-shadow)",
                position: "relative",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  flexWrap: "wrap",
                  gap: 10,
                  marginBottom: 10,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span
                    style={{
                      padding: "4px 10px",
                      borderRadius: 8,
                      background: isLobby
                        ? "var(--primary-light)"
                        : "rgba(245, 158, 11, 0.12)",
                      color: isLobby ? "#0856C8" : "#D97706",
                      fontSize: 12,
                      fontWeight: 800,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 5,
                    }}
                  >
                    {isLobby ? "🏷️ LOBBY" : "👤 USER"}
                  </span>
                  <h3
                    style={{
                      margin: 0,
                      fontSize: 16,
                      fontWeight: 800,
                      color: "var(--text-primary)",
                    }}
                  >
                    {rep.name || rep.targetName}
                  </h3>
                  <span
                    style={{
                      padding: "3px 8px",
                      borderRadius: 12,
                      fontSize: 11,
                      fontWeight: 800,
                      background:
                        status === "pending"
                          ? "rgba(239, 68, 68, 0.12)"
                          : status === "resolved"
                            ? "rgba(16, 185, 129, 0.12)"
                            : "rgba(100, 116, 139, 0.12)",
                      color:
                        status === "pending"
                          ? "#EF4444"
                          : status === "resolved"
                            ? "#10B981"
                            : "#64748B",
                    }}
                  >
                    {status.toUpperCase()}
                  </span>
                </div>

                <span style={{ fontSize: 12, color: "var(--text-faint)" }}>
                  Reported {rep.time} by{" "}
                  <strong>{rep.reporter || "Community Member"}</strong>
                </span>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  marginBottom: 10,
                  fontSize: 13,
                  fontWeight: 700,
                  color: "#EF4444",
                }}
              >
                <span>⚠️ Violation Reason:</span>
                <span
                  style={{
                    padding: "2px 8px",
                    background: "rgba(239, 68, 68, 0.08)",
                    borderRadius: 6,
                  }}
                >
                  {rep.reason}
                </span>
              </div>

              {rep.details && (
                <div
                  style={{
                    padding: "10px 14px",
                    background: "rgba(239, 68, 68, 0.05)",
                    border: "1px solid rgba(239, 68, 68, 0.25)",
                    borderRadius: 8,
                    fontSize: 13,
                    color: "var(--text-secondary)",
                    fontStyle: "italic",
                    marginBottom: 14,
                  }}
                >
                  "{rep.details}"
                </div>
              )}

              {!isPending && (
                <div
                  style={{
                    marginTop: 10,
                    padding: "8px 12px",
                    background: "var(--bg-surface-alt)",
                    borderRadius: 8,
                    fontSize: 12,
                    color: "var(--text-muted)",
                    display: "flex",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: 8,
                  }}
                >
                  <span>
                    Action Taken: <strong>{rep.actionTaken || "Actioned"}</strong>
                    {rep.adminNote ? ` — Note: "${rep.adminNote}"` : ""}
                  </span>
                  <span>
                    Handled by <strong>{rep.resolvedBy || "Admin"}</strong>{" "}
                    {rep.resolvedAt || ""}
                  </span>
                </div>
              )}

              {isPending && (
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 10,
                    marginTop: 14,
                    paddingTop: 12,
                    borderTop: "1px solid var(--border-subtle)",
                  }}
                >
                  <button
                    onClick={() => {
                      if (isLobby) {
                        const lobbyObj = lobbies.find(
                          (l) => l.id === rep.targetId || l.title === rep.name
                        );
                        if (lobbyObj) setInspectingLobby(lobbyObj);
                        else showToast("Lobby details no longer accessible.");
                      } else {
                        const userObj = users.find(
                          (u) =>
                            u.id === rep.targetId ||
                            u.handle.toLowerCase() ===
                              rep.name.replace(/^@/, "").toLowerCase()
                        );
                        if (userObj) setInspectingUser(userObj);
                        else showToast("User profile no longer accessible.");
                      }
                    }}
                    style={{
                      background: "none",
                      border: "none",
                      color: "var(--primary-text)",
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4,
                    }}
                  >
                    🔍 Inspect Target & Context →
                  </button>

                  <div style={{ display: "flex", gap: 8 }}>
                    <Button
                      v="line"
                      sm
                      onClick={() => {
                        if (onResolveReport) {
                          onResolveReport(rep.id, {
                            status: "dismissed",
                            actionTaken: "Dismissed without penalty",
                            adminNote:
                              "Report reviewed and determined to be non-violating.",
                          });
                        } else if (onDismissReport) {
                          onDismissReport(rep.id);
                        }
                      }}
                    >
                      Dismiss Report
                    </Button>

                    {isLobby ? (
                      <Button
                        v="bad"
                        sm
                        onClick={() => {
                          setConfirmModalData({
                            title: `Delete Lobby "${rep.name}"?`,
                            message: `This will remove the lobby from the live feed and resolve Report #${rep.id}.`,
                            confirmText: "Delete Lobby",
                            isDanger: true,
                            onConfirm: () => {
                              if (onDeleteLobby)
                                onDeleteLobby(rep.targetId || rep.id, rep.name);
                              if (onResolveReport) {
                                onResolveReport(rep.id, {
                                  status: "resolved",
                                  actionTaken: "Deleted Lobby",
                                  adminNote: `Infringing lobby "${rep.name}" removed from platform.`,
                                });
                              }
                              setConfirmModalData(null);
                            },
                          });
                        }}
                      >
                        Delete Lobby
                      </Button>
                    ) : (
                      <Button
                        v="bad"
                        sm
                        onClick={() => {
                          setConfirmModalData({
                            title: `Ban User "${rep.name}"?`,
                            message: `This will ban the account from FindMate and resolve Report #${rep.id}.`,
                            confirmText: "Ban Account",
                            isDanger: true,
                            onConfirm: () => {
                              if (onBanUser)
                                onBanUser(rep.targetId || rep.name, rep.name);
                              if (onResolveReport) {
                                onResolveReport(rep.id, {
                                  status: "resolved",
                                  actionTaken: "Banned User",
                                  adminNote: `User account @${rep.name.replace(/^@/, "")} suspended.`,
                                });
                              }
                              setConfirmModalData(null);
                            },
                          });
                        }}
                      >
                        Ban Offending User
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
