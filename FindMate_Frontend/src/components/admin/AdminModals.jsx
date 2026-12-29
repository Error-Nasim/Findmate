import Avatar from "../ui/Avatar.jsx";
import Button from "../ui/Button.jsx";
import Tag from "../ui/Tag.jsx";

export default function AdminModals({
  inspectingUser,
  setInspectingUser,
  inspectingLobby,
  setInspectingLobby,
  confirmModalData,
  setConfirmModalData,
  onBanUser,
  onUnbanUser,
  onDeleteUser,
  onDeleteLobby,
}) {
  return (
    <>
      {/* 1. User Inspector Modal */}
      {inspectingUser && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0, 0, 0, 0.55)",
            backdropFilter: "blur(4px)",
            zIndex: 1000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
          }}
          onClick={() => setInspectingUser(null)}
        >
          <div
            style={{
              background: "var(--bg-card)",
              border: "1px solid var(--border-subtle)",
              borderRadius: 20,
              width: "100%",
              maxWidth: 580,
              maxHeight: "90vh",
              overflowY: "auto",
              padding: 28,
              boxShadow: "0 20px 40px rgba(0,0,0,0.25)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                marginBottom: 18,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <Avatar
                  initials={
                    inspectingUser.avatar ||
                    inspectingUser.name?.slice(0, 2) ||
                    "U"
                  }
                  size={52}
                />
                <div>
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 8 }}
                  >
                    <h2
                      style={{
                        margin: 0,
                        fontSize: 20,
                        fontWeight: 900,
                        color: "var(--text-primary)",
                      }}
                    >
                      {inspectingUser.name}
                    </h2>
                    {inspectingUser.isBanned && (
                      <span
                        style={{
                          fontSize: 11,
                          background: "#EF4444",
                          color: "#fff",
                          padding: "2px 6px",
                          borderRadius: 8,
                          fontWeight: 800,
                        }}
                      >
                        BANNED
                      </span>
                    )}
                  </div>
                  <div style={{ color: "var(--text-muted)", fontSize: 13 }}>
                    @{inspectingUser.handle}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setInspectingUser(null)}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: 20,
                  color: "var(--text-muted)",
                  cursor: "pointer",
                }}
              >
                ✕
              </button>
            </div>

            {inspectingUser.bio && (
              <p
                style={{
                  fontSize: 13,
                  color: "var(--text-secondary)",
                  lineHeight: 1.5,
                  margin: "0 0 16px",
                }}
              >
                "{inspectingUser.bio}"
              </p>
            )}

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: 10,
                marginBottom: 20,
              }}
            >
              <div
                style={{
                  padding: "10px 12px",
                  background: "var(--bg-surface-alt)",
                  borderRadius: 10,
                  textAlign: "center",
                }}
              >
                <div
                  style={{
                    fontSize: 11,
                    color: "var(--text-muted)",
                    fontWeight: 700,
                  }}
                >
                  RELIABILITY
                </div>
                <div
                  style={{
                    fontSize: 18,
                    fontWeight: 900,
                    color:
                      inspectingUser.reliability >= 95 ? "#10B981" : "#F59E0B",
                  }}
                >
                  {inspectingUser.reliability}%
                </div>
              </div>
              <div
                style={{
                  padding: "10px 12px",
                  background: "var(--bg-surface-alt)",
                  borderRadius: 10,
                  textAlign: "center",
                }}
              >
                <div
                  style={{
                    fontSize: 11,
                    color: "var(--text-muted)",
                    fontWeight: 700,
                  }}
                >
                  ROOMS JOINED
                </div>
                <div
                  style={{
                    fontSize: 18,
                    fontWeight: 900,
                    color: "var(--text-primary)",
                  }}
                >
                  {inspectingUser.roomsJoined || 0}
                </div>
              </div>
              <div
                style={{
                  padding: "10px 12px",
                  background: "var(--bg-surface-alt)",
                  borderRadius: 10,
                  textAlign: "center",
                }}
              >
                <div
                  style={{
                    fontSize: 11,
                    color: "var(--text-muted)",
                    fontWeight: 700,
                  }}
                >
                  COMPLETED
                </div>
                <div
                  style={{ fontSize: 18, fontWeight: 900, color: "#10B981" }}
                >
                  {inspectingUser.roomsCompleted || 0}
                </div>
              </div>
            </div>

            <div style={{ marginBottom: 20 }}>
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 800,
                  color: "var(--text-muted)",
                  display: "block",
                  marginBottom: 6,
                }}
              >
                PROFILE TAGS:
              </span>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {(inspectingUser.tags || []).map((t) => (
                  <Tag key={t} label={t} />
                ))}
              </div>
            </div>

            <div style={{ marginBottom: 24 }}>
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 800,
                  color: "var(--text-muted)",
                  display: "block",
                  marginBottom: 8,
                }}
              >
                TEAMMATE REVIEWS ({inspectingUser.ratings?.length || 0}):
              </span>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                  maxHeight: 180,
                  overflowY: "auto",
                }}
              >
                {(inspectingUser.ratings || []).map((r, i) => (
                  <div
                    key={i}
                    style={{
                      padding: "8px 12px",
                      background: "var(--bg-surface-alt)",
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                  >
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
                        }}
                      >
                        {r.rater} (@{r.raterHandle})
                      </span>
                      <span style={{ color: "#F59E0B", fontWeight: 800 }}>
                        ★ {r.score}
                      </span>
                    </div>
                    <div
                      style={{
                        color: "var(--text-secondary)",
                        fontStyle: "italic",
                      }}
                    >
                      "{r.comment}"
                    </div>
                  </div>
                ))}
                {(!inspectingUser.ratings ||
                  inspectingUser.ratings.length === 0) && (
                  <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                    No ratings left yet.
                  </div>
                )}
              </div>
            </div>

            <div
              style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}
            >
              <Button v="line" onClick={() => setInspectingUser(null)}>
                Close
              </Button>
              {inspectingUser.handle?.toLowerCase() === "error-nasim" ? (
                <span
                  style={{
                    fontSize: 12,
                    color: "var(--text-muted)",
                    fontStyle: "italic",
                    alignSelf: "center",
                  }}
                >
                  👑 Superadmin Account Protected
                </span>
              ) : (
                <>
                  {inspectingUser.isBanned ? (
                    <Button
                      v="ghost"
                      onClick={() => {
                        if (onUnbanUser)
                          onUnbanUser(
                            inspectingUser.handle,
                            inspectingUser.name
                          );
                        setInspectingUser((prev) => ({
                          ...prev,
                          isBanned: false,
                        }));
                      }}
                    >
                      Re-instate User
                    </Button>
                  ) : (
                    <Button
                      v="bad"
                      onClick={() => {
                        if (onBanUser)
                          onBanUser(
                            inspectingUser.handle,
                            inspectingUser.name
                          );
                        setInspectingUser((prev) => ({
                          ...prev,
                          isBanned: true,
                        }));
                      }}
                    >
                      Ban Account
                    </Button>
                  )}
                  <Button
                    v="bad"
                    onClick={() => {
                      const uId = inspectingUser.id;
                      const uHandle = inspectingUser.handle;
                      const uName = inspectingUser.name;
                      setConfirmModalData({
                        title: `Delete User @${uHandle}?`,
                        message: `Are you sure you want to permanently delete ${uName} (@${uHandle})? All records will be removed.`,
                        confirmText: "Delete Permanently",
                        isDanger: true,
                        onConfirm: () => {
                          if (onDeleteUser) onDeleteUser(uId);
                          setInspectingUser(null);
                          setConfirmModalData(null);
                        },
                      });
                    }}
                  >
                    🗑️ Delete User
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. Lobby Inspector Modal */}
      {inspectingLobby && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0, 0, 0, 0.55)",
            backdropFilter: "blur(4px)",
            zIndex: 1000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
          }}
          onClick={() => setInspectingLobby(null)}
        >
          <div
            style={{
              background: "var(--bg-card)",
              border: "1px solid var(--border-subtle)",
              borderRadius: 20,
              width: "100%",
              maxWidth: 620,
              maxHeight: "90vh",
              overflowY: "auto",
              padding: 28,
              boxShadow: "0 20px 40px rgba(0,0,0,0.25)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                marginBottom: 16,
              }}
            >
              <div>
                <span
                  style={{
                    padding: "3px 8px",
                    borderRadius: 10,
                    fontSize: 11,
                    fontWeight: 800,
                    background: "var(--primary-light)",
                    color: "var(--primary-text)",
                  }}
                >
                  {inspectingLobby.category}
                </span>
                <h2
                  style={{
                    margin: "6px 0 2px",
                    fontSize: 19,
                    fontWeight: 900,
                    color: "var(--text-primary)",
                  }}
                >
                  {inspectingLobby.title}
                </h2>
                <div style={{ fontSize: 13, color: "var(--text-muted)" }}>
                  Hosted by <strong>{inspectingLobby.host}</strong> (@
                  {inspectingLobby.handle}) • Location:{" "}
                  {inspectingLobby.location} (
                  {inspectingLobby.locationDetail || "N/A"})
                </div>
              </div>
              <button
                onClick={() => setInspectingLobby(null)}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: 20,
                  color: "var(--text-muted)",
                  cursor: "pointer",
                }}
              >
                ✕
              </button>
            </div>

            <p
              style={{
                fontSize: 13,
                color: "var(--text-secondary)",
                lineHeight: 1.5,
                margin: "0 0 16px",
              }}
            >
              "{inspectingLobby.description}"
            </p>

            <div style={{ marginBottom: 20 }}>
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 800,
                  color: "var(--text-muted)",
                  display: "block",
                  marginBottom: 8,
                }}
              >
                SQUAD CHAT MESSAGES ({inspectingLobby.chatMessages?.length || 0}
                ):
              </span>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                  maxHeight: 180,
                  overflowY: "auto",
                  padding: 12,
                  background: "var(--bg-surface-alt)",
                  borderRadius: 12,
                }}
              >
                {(inspectingLobby.chatMessages || []).map((m, i) => (
                  <div key={i} style={{ fontSize: 12 }}>
                    {m.type === "system" ? (
                      <span
                        style={{
                          color: "var(--primary-text)",
                          fontStyle: "italic",
                          fontWeight: 600,
                        }}
                      >
                        ⚙️ {m.text}
                      </span>
                    ) : (
                      <div>
                        <strong>{m.sender}:</strong>{" "}
                        <span style={{ color: "var(--text-secondary)" }}>
                          {m.text}
                        </span>{" "}
                        <span
                          style={{ fontSize: 10, color: "var(--text-faint)" }}
                        >
                          {m.time}
                        </span>
                      </div>
                    )}
                  </div>
                ))}
                {(!inspectingLobby.chatMessages ||
                  inspectingLobby.chatMessages.length === 0) && (
                  <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                    No chat messages recorded yet.
                  </div>
                )}
              </div>
            </div>

            <div
              style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}
            >
              <Button v="line" onClick={() => setInspectingLobby(null)}>
                Close
              </Button>
              <Button
                v="bad"
                onClick={() => {
                  if (onDeleteLobby)
                    onDeleteLobby(inspectingLobby.id, inspectingLobby.title);
                  setInspectingLobby(null);
                }}
              >
                Delete This Lobby
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* 3. Confirmation Dialog Modal */}
      {confirmModalData && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0, 0, 0, 0.55)",
            backdropFilter: "blur(4px)",
            zIndex: 1100,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
          }}
          onClick={() => setConfirmModalData(null)}
        >
          <div
            style={{
              background: "var(--bg-card)",
              border: "1px solid var(--border-subtle)",
              borderRadius: 20,
              width: "100%",
              maxWidth: 440,
              padding: 24,
              boxShadow: "0 20px 40px rgba(0,0,0,0.25)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3
              style={{
                margin: "0 0 8px",
                fontSize: 18,
                fontWeight: 900,
                color: "var(--text-primary)",
              }}
            >
              {confirmModalData.title}
            </h3>
            <p
              style={{
                margin: "0 0 20px",
                fontSize: 13,
                color: "var(--text-secondary)",
                lineHeight: 1.5,
              }}
            >
              {confirmModalData.message}
            </p>
            <div
              style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}
            >
              <Button v="line" onClick={() => setConfirmModalData(null)}>
                Cancel
              </Button>
              <Button
                v={confirmModalData.isDanger ? "bad" : "primary"}
                onClick={confirmModalData.onConfirm}
              >
                {confirmModalData.confirmText || "Confirm"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
