import { useState, useMemo } from "react";
import Avatar from "../ui/Avatar.jsx";
import Button from "../ui/Button.jsx";
import { calculateUserRating } from "../../data/users.js";

export default function UsersTab({
  users,
  isSuperAdmin,
  onUpdateUserReliability,
  onUpdateUserRole,
  onUnbanUser,
  onBanUser,
  onDeleteUser,
  setInspectingUser,
  setConfirmModalData,
  showToast,
}) {
  const [userSearch, setUserSearch] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState("all");
  const [userStatusFilter, setUserStatusFilter] = useState("all");

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const matchesRole =
        userRoleFilter === "all" ||
        (userRoleFilter === "admin" && u.role === "admin") ||
        (userRoleFilter === "member" && u.role !== "admin");

      const matchesStatus =
        userStatusFilter === "all" ||
        (userStatusFilter === "banned" && u.isBanned) ||
        (userStatusFilter === "active" && !u.isBanned);

      const query = userSearch.toLowerCase();
      const matchesSearch =
        !query ||
        u.name.toLowerCase().includes(query) ||
        u.handle.toLowerCase().includes(query) ||
        (u.bio && u.bio.toLowerCase().includes(query));

      return matchesRole && matchesStatus && matchesSearch;
    });
  }, [users, userRoleFilter, userStatusFilter, userSearch]);

  return (
    <div>
      {/* Search & Filter Header */}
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
            flex: "1 1 300px",
          }}
        >
          <div style={{ position: "relative", flex: "1 1 240px" }}>
            <input
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              placeholder="Search user by name, @handle, or bio…"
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
            value={userRoleFilter}
            onChange={(e) => setUserRoleFilter(e.target.value)}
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
            <option value="all">All Roles</option>
            <option value="member">Members</option>
            <option value="admin">Administrators</option>
          </select>

          <select
            value={userStatusFilter}
            onChange={(e) => setUserStatusFilter(e.target.value)}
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
            <option value="all">All Statuses</option>
            <option value="active">Active Only</option>
            <option value="banned">Banned Only</option>
          </select>
        </div>

        <div
          style={{
            fontSize: 13,
            color: "var(--text-muted)",
            fontWeight: 700,
          }}
        >
          Showing {filteredUsers.length} of {users.length} registered members
        </div>
      </div>

      {/* Users Table */}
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
              minWidth: 1060,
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
                <th style={{ padding: "14px 18px", minWidth: 170 }}>USER</th>
                <th style={{ padding: "14px 12px", minWidth: 110 }}>ROLE</th>
                <th style={{ padding: "14px 12px", minWidth: 95 }}>
                  RELIABILITY
                </th>
                <th style={{ padding: "14px 12px", minWidth: 130 }}>
                  ROOMS JOINED/COMPLETED
                </th>
                <th style={{ padding: "14px 12px", minWidth: 75 }}>RATING</th>
                <th style={{ padding: "14px 12px", minWidth: 80 }}>STATUS</th>
                <th
                  style={{
                    padding: "14px 18px",
                    textAlign: "right",
                    minWidth: 260,
                  }}
                >
                  ACTIONS
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((u) => {
                const ratingObj = calculateUserRating(u.ratings || []);
                const isNasimTarget = Boolean(
                  (u.handle &&
                    u.handle.toLowerCase().replace(/^@/, "") === "error-nasim") ||
                    u.id === "u1" ||
                    (u.email &&
                      u.email.toLowerCase() === "nasim@findmate.local")
                );
                const isSuperAdminTarget =
                  isNasimTarget || u.role === "superadmin";
                const isAdminTarget = !isSuperAdminTarget && u.role === "admin";
                const isBanned = Boolean(u.isBanned);

                return (
                  <tr
                    key={u.id || u.handle}
                    style={{
                      borderBottom: "1px solid var(--border-subtle)",
                      transition: "background 0.15s ease",
                    }}
                  >
                    <td style={{ padding: "14px 18px", whiteSpace: "nowrap" }}>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 12,
                        }}
                      >
                        <Avatar
                          initials={u.avatar || u.name?.slice(0, 2) || "U"}
                          size={36}
                        />
                        <div>
                          <div
                            style={{
                              fontWeight: 800,
                              color: "var(--text-primary)",
                              display: "flex",
                              alignItems: "center",
                              gap: 6,
                            }}
                          >
                            {u.name}
                            {isNasimTarget && (
                              <span
                                style={{
                                  fontSize: 10,
                                  background: "#FEF3C7",
                                  color: "#B45309",
                                  padding: "1px 6px",
                                  borderRadius: 8,
                                  fontWeight: 800,
                                }}
                              >
                                FOUNDER
                              </span>
                            )}
                          </div>
                          <div
                            style={{ fontSize: 12, color: "var(--text-muted)" }}
                          >
                            @{u.handle}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td style={{ padding: "14px 12px", whiteSpace: "nowrap" }}>
                      {isNasimTarget ? (
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 4,
                            padding: "4px 10px",
                            borderRadius: 12,
                            fontSize: 11,
                            fontWeight: 800,
                            background:
                              "linear-gradient(135deg, rgba(245,158,11,0.2), rgba(234,179,8,0.25))",
                            color: "#B45309",
                            border: "1px solid rgba(245,158,11,0.5)",
                          }}
                        >
                          👑 Founder (Superadmin)
                        </span>
                      ) : isSuperAdminTarget ? (
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 4,
                            padding: "4px 10px",
                            borderRadius: 12,
                            fontSize: 11,
                            fontWeight: 800,
                            background: "rgba(139, 92, 246, 0.15)",
                            color: "#0F5C66",
                            border: "1px solid rgba(139, 92, 246, 0.35)",
                          }}
                        >
                          👑 Super Admin
                        </span>
                      ) : isAdminTarget ? (
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 4,
                            padding: "4px 10px",
                            borderRadius: 12,
                            fontSize: 11,
                            fontWeight: 800,
                            background: "var(--primary-light)",
                            color: "var(--primary-text)",
                            border: "1px solid var(--primary-border)",
                          }}
                        >
                          🛡️ Admin
                        </span>
                      ) : (
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 4,
                            padding: "4px 10px",
                            borderRadius: 12,
                            fontSize: 11,
                            fontWeight: 800,
                            background: "var(--bg-surface-alt)",
                            color: "var(--text-secondary)",
                            border: "1px solid var(--border-subtle)",
                          }}
                        >
                          👤 Member
                        </span>
                      )}
                    </td>

                    <td style={{ padding: "14px 12px", whiteSpace: "nowrap" }}>
                      <div
                        style={{ display: "flex", alignItems: "center", gap: 8 }}
                      >
                        <span
                          style={{
                            fontWeight: 800,
                            color:
                              u.reliability >= 95
                                ? "#10B981"
                                : u.reliability >= 85
                                  ? "#F59E0B"
                                  : "#EF4444",
                          }}
                        >
                          {u.reliability || 95}%
                        </span>
                        <div style={{ display: "flex", gap: 2 }}>
                          <button
                            onClick={() => {
                              const next = Math.min(
                                100,
                                (u.reliability || 95) + 2
                              );
                              if (onUpdateUserReliability)
                                onUpdateUserReliability(u.id, next);
                            }}
                            title="Boost Reliability (+2%)"
                            style={{
                              background: "none",
                              border: "1px solid var(--border-subtle)",
                              borderRadius: 4,
                              cursor: "pointer",
                              fontSize: 10,
                              padding: "2px 4px",
                              color: "var(--text-muted)",
                            }}
                          >
                            +
                          </button>
                          <button
                            onClick={() => {
                              const next = Math.max(
                                0,
                                (u.reliability || 95) - 5
                              );
                              if (onUpdateUserReliability)
                                onUpdateUserReliability(u.id, next);
                            }}
                            title="Penalize Reliability (-5%)"
                            style={{
                              background: "none",
                              border: "1px solid var(--border-subtle)",
                              borderRadius: 4,
                              cursor: "pointer",
                              fontSize: 10,
                              padding: "2px 4px",
                              color: "var(--text-muted)",
                            }}
                          >
                            -
                          </button>
                        </div>
                      </div>
                    </td>

                    <td
                      style={{
                        padding: "14px 12px",
                        color: "var(--text-secondary)",
                        whiteSpace: "nowrap",
                      }}
                    >
                      <strong>{u.roomsJoined || 0}</strong> joined •{" "}
                      <strong style={{ color: "#10B981" }}>
                        {u.roomsCompleted || 0}
                      </strong>{" "}
                      completed
                    </td>

                    <td style={{ padding: "14px 12px", whiteSpace: "nowrap" }}>
                      <span style={{ fontWeight: 800, color: "#F59E0B" }}>
                        ★ {ratingObj.average}
                      </span>{" "}
                      <span style={{ fontSize: 11, color: "var(--text-faint)" }}>
                        ({ratingObj.count})
                      </span>
                    </td>

                    <td style={{ padding: "14px 12px", whiteSpace: "nowrap" }}>
                      {isBanned ? (
                        <span
                          style={{
                            padding: "3px 9px",
                            borderRadius: 12,
                            fontSize: 11,
                            fontWeight: 800,
                            background: "rgba(239, 68, 68, 0.12)",
                            color: "#EF4444",
                            border: "1px solid rgba(239, 68, 68, 0.3)",
                          }}
                        >
                          🚫 BANNED
                        </span>
                      ) : (
                        <span
                          style={{
                            padding: "3px 9px",
                            borderRadius: 12,
                            fontSize: 11,
                            fontWeight: 800,
                            background: "rgba(16, 185, 129, 0.12)",
                            color: "#10B981",
                            border: "1px solid rgba(16, 185, 129, 0.3)",
                          }}
                        >
                          ● ACTIVE
                        </span>
                      )}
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
                          onClick={() => setInspectingUser(u)}
                          style={{ padding: "6px 11px", fontSize: 12 }}
                        >
                          Inspect
                        </Button>

                        {isNasimTarget ? (
                          <span
                            style={{
                              fontSize: 11,
                              color: "#D97706",
                              fontWeight: 800,
                              padding: "5px 9px",
                              background: "#FEF3C7",
                              borderRadius: 8,
                              whiteSpace: "nowrap",
                            }}
                          >
                            👑 Permanent Superadmin
                          </span>
                        ) : (
                          <>
                            {isSuperAdmin ? (
                              <>
                                {isSuperAdminTarget ? (
                                  <>
                                    <Button
                                      v="ghost"
                                      sm
                                      style={{
                                        padding: "6px 10px",
                                        fontSize: 12,
                                      }}
                                      onClick={() => {
                                        if (onUpdateUserRole)
                                          onUpdateUserRole(u.id, "admin");
                                        showToast(
                                          `Demoted @${u.handle} to Admin`
                                        );
                                      }}
                                    >
                                      Demote to Admin
                                    </Button>
                                    <Button
                                      v="ghost"
                                      sm
                                      style={{
                                        padding: "6px 10px",
                                        fontSize: 12,
                                      }}
                                      onClick={() => {
                                        if (onUpdateUserRole)
                                          onUpdateUserRole(u.id, "member");
                                        showToast(
                                          `Demoted @${u.handle} to Member`
                                        );
                                      }}
                                    >
                                      Demote to Member
                                    </Button>
                                  </>
                                ) : isAdminTarget ? (
                                  <>
                                    <Button
                                      v="primary"
                                      sm
                                      style={{
                                        padding: "6px 10px",
                                        fontSize: 12,
                                      }}
                                      onClick={() => {
                                        if (onUpdateUserRole)
                                          onUpdateUserRole(u.id, "superadmin");
                                        showToast(
                                          `Promoted @${u.handle} to Super Admin!`
                                        );
                                      }}
                                    >
                                      👑 Make Super Admin
                                    </Button>
                                    <Button
                                      v="ghost"
                                      sm
                                      style={{
                                        padding: "6px 10px",
                                        fontSize: 12,
                                      }}
                                      onClick={() => {
                                        if (onUpdateUserRole)
                                          onUpdateUserRole(u.id, "member");
                                        showToast(
                                          `Demoted @${u.handle} to Member`
                                        );
                                      }}
                                    >
                                      Demote to Member
                                    </Button>
                                  </>
                                ) : (
                                  <Button
                                    v="ghost"
                                    sm
                                    style={{ padding: "6px 10px", fontSize: 12 }}
                                    onClick={() => {
                                      if (onUpdateUserRole)
                                        onUpdateUserRole(u.id, "admin");
                                      showToast(
                                        `Promoted @${u.handle} to Admin`
                                      );
                                    }}
                                  >
                                    + Make Admin
                                  </Button>
                                )}
                              </>
                            ) : (
                              isSuperAdminTarget && (
                                <span
                                  style={{
                                    fontSize: 11,
                                    color: "var(--text-muted)",
                                    fontStyle: "italic",
                                    padding: "4px 6px",
                                    whiteSpace: "nowrap",
                                  }}
                                >
                                  Protected (Superadmin)
                                </span>
                              )
                            )}

                            {isBanned ? (
                              <Button
                                v="ghost"
                                sm
                                style={{ padding: "6px 10px", fontSize: 12 }}
                                onClick={() => {
                                  if (onUnbanUser)
                                    onUnbanUser(u.handle, u.name);
                                }}
                              >
                                Re-instate
                              </Button>
                            ) : (
                              <Button
                                v="bad"
                                sm
                                style={{ padding: "6px 10px", fontSize: 12 }}
                                onClick={() => {
                                  setConfirmModalData({
                                    title: `Ban User @${u.handle}?`,
                                    message: `Are you sure you want to ban ${u.name}? They will only have read-only access to view their past history.`,
                                    confirmText: "Confirm Ban",
                                    isDanger: true,
                                    onConfirm: () => {
                                      if (onBanUser)
                                        onBanUser(u.handle, u.name);
                                      setConfirmModalData(null);
                                    },
                                  });
                                }}
                              >
                                Ban
                              </Button>
                            )}

                            <Button
                              v="bad"
                              sm
                              title="Permanently Delete User"
                              style={{ padding: "6px 9px", minWidth: 32 }}
                              onClick={() => {
                                setConfirmModalData({
                                  title: `Delete User @${u.handle}?`,
                                  message: `Are you sure you want to permanently delete ${u.name} (@${u.handle})? All their hosted lobbies and records will be deleted. This cannot be undone.`,
                                  confirmText: "Permanently Delete",
                                  isDanger: true,
                                  onConfirm: () => {
                                    if (onDeleteUser) onDeleteUser(u.id);
                                    setConfirmModalData(null);
                                  },
                                });
                              }}
                            >
                              🗑️
                            </Button>
                          </>
                        )}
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
