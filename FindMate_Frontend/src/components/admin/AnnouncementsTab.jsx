import { useState } from "react";
import Button from "../ui/Button.jsx";

export default function AnnouncementsTab({
  announcements,
  onCreateAnnouncement,
  onDeleteAnnouncement,
  showToast,
}) {
  const [annTitle, setAnnTitle] = useState("");
  const [annMessage, setAnnMessage] = useState("");
  const [annType, setAnnType] = useState("info");

  const handleCreateNewAnnouncement = (e) => {
    e.preventDefault();
    if (!annTitle.trim() || !annMessage.trim()) {
      showToast("Please provide both a title and message.");
      return;
    }
    const icons = {
      info: "ℹ️",
      warning: "⚠️",
      alert: "🚨",
      success: "🎉",
    };
    if (onCreateAnnouncement) {
      onCreateAnnouncement({
        title: annTitle.trim(),
        message: annMessage.trim(),
        type: annType,
        icon: icons[annType] || "📢",
      });
    }
    setAnnTitle("");
    setAnnMessage("");
    showToast("Announcement broadcasted live to all users!");
  };

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
        gap: 24,
      }}
    >
      {/* Create Announcement */}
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
            fontSize: 18,
            fontWeight: 800,
            color: "var(--text-primary)",
          }}
        >
          Broadcast Live Announcement
        </h3>
        <p
          style={{
            margin: "0 0 18px",
            fontSize: 13,
            color: "var(--text-muted)",
          }}
        >
          Publish a top banner that displays in real-time across all user
          sessions.
        </p>

        <form
          onSubmit={handleCreateNewAnnouncement}
          style={{ display: "flex", flexDirection: "column", gap: 14 }}
        >
          <div>
            <label
              style={{
                display: "block",
                fontSize: 12,
                fontWeight: 700,
                color: "var(--text-secondary)",
                marginBottom: 6,
              }}
            >
              Announcement Title
            </label>
            <input
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              placeholder="e.g. ⚡ SBU Hackathon Lobbies Now Live!"
              style={{
                width: "100%",
                padding: "10px 14px",
                background: "var(--bg-input)",
                border: "1px solid var(--border-subtle)",
                borderRadius: 10,
                fontSize: 13,
                color: "var(--text-primary)",
              }}
            />
          </div>

          <div>
            <label
              style={{
                display: "block",
                fontSize: 12,
                fontWeight: 700,
                color: "var(--text-secondary)",
                marginBottom: 6,
              }}
            >
              Message Content
            </label>
            <textarea
              rows={3}
              value={annMessage}
              onChange={(e) => setAnnMessage(e.target.value)}
              placeholder="e.g. Pair up with teammates for the 48-hour challenge. Check the #hackathon filter on the feed!"
              style={{
                width: "100%",
                padding: "10px 14px",
                background: "var(--bg-input)",
                border: "1px solid var(--border-subtle)",
                borderRadius: 10,
                fontSize: 13,
                color: "var(--text-primary)",
                resize: "vertical",
              }}
            />
          </div>

          <div>
            <label
              style={{
                display: "block",
                fontSize: 12,
                fontWeight: 700,
                color: "var(--text-secondary)",
                marginBottom: 6,
              }}
            >
              Banner Theme / Severity
            </label>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, 1fr)",
                gap: 8,
              }}
            >
              {[
                { id: "info", label: "ℹ️ Information (Blue)" },
                { id: "warning", label: "⚠️ Notice (Amber)" },
                { id: "alert", label: "🚨 Urgent Alert (Red)" },
                { id: "success", label: "🎉 Celebration (Green)" },
              ].map((t) => (
                <button
                  type="button"
                  key={t.id}
                  onClick={() => setAnnType(t.id)}
                  style={{
                    padding: "8px 10px",
                    borderRadius: 8,
                    border:
                      annType === t.id
                        ? "2px solid var(--primary)"
                        : "1px solid var(--border-subtle)",
                    background:
                      annType === t.id
                        ? "var(--primary-light)"
                        : "var(--bg-surface-alt)",
                    color:
                      annType === t.id
                        ? "var(--primary-text)"
                        : "var(--text-secondary)",
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {annTitle && (
            <div style={{ marginTop: 8 }}>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 800,
                  color: "var(--text-faint)",
                  textTransform: "uppercase",
                }}
              >
                Live Preview:
              </span>
              <div
                style={{
                  marginTop: 4,
                  padding: "8px 14px",
                  borderRadius: 8,
                  background:
                    annType === "alert"
                      ? "#E11D48"
                      : annType === "warning"
                        ? "#D97706"
                        : annType === "success"
                          ? "#059669"
                          : "#0644A0",
                  color: "#FFFFFF",
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                <strong>{annTitle}</strong> — {annMessage || "Your message here"}
              </div>
            </div>
          )}

          <Button v="primary" type="submit">
            📢 Broadcast Globally
          </Button>
        </form>
      </div>

      {/* Active Broadcasts */}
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
              fontSize: 18,
              fontWeight: 800,
              color: "var(--text-primary)",
            }}
          >
            Active Broadcast Banners
          </h3>
          <span style={{ fontSize: 12, color: "#10B981", fontWeight: 700 }}>
            {announcements.length} Active
          </span>
        </div>
        <p
          style={{
            margin: "0 0 16px",
            fontSize: 13,
            color: "var(--text-muted)",
          }}
        >
          Banners currently visible to visitors across FindMate
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {announcements.map((ann) => (
            <div
              key={ann.id}
              style={{
                padding: 16,
                background: "var(--bg-surface-alt)",
                border: "1px solid var(--border-subtle)",
                borderRadius: 12,
                position: "relative",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  marginBottom: 4,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span>{ann.icon || "📢"}</span>
                  <h4
                    style={{
                      margin: 0,
                      fontSize: 14,
                      fontWeight: 800,
                      color: "var(--text-primary)",
                    }}
                  >
                    {ann.title}
                  </h4>
                </div>
                <span style={{ fontSize: 11, color: "var(--text-faint)" }}>
                  {ann.createdAt}
                </span>
              </div>
              <p
                style={{
                  margin: "4px 0 12px",
                  fontSize: 13,
                  color: "var(--text-secondary)",
                }}
              >
                {ann.message}
              </p>
              <Button
                v="line"
                sm
                onClick={() => {
                  if (onDeleteAnnouncement) onDeleteAnnouncement(ann.id);
                }}
              >
                Delete Broadcast
              </Button>
            </div>
          ))}

          {announcements.length === 0 && (
            <div
              style={{
                textAlign: "center",
                padding: "40px 20px",
                color: "var(--text-muted)",
                fontSize: 13,
              }}
            >
              No active broadcasts right now.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
