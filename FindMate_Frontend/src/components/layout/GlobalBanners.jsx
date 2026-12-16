import { useAppState } from "../../context/AppStateContext.jsx";

export default function GlobalBanners() {
  const {
    announcements,
    dismissedAnnouncements,
    setDismissedAnnouncements,
    currentUser,
  } = useAppState();

  return (
    <>
      {/* ── Global Announcement Banner ── */}
      {announcements
        .filter((a) => a.isActive && !dismissedAnnouncements.has(a.id))
        .slice(0, 1)
        .map((ann) => (
          <div
            key={ann.id}
            style={{
              background:
                ann.type === "alert"
                  ? "linear-gradient(90deg, #E11D48, #BE123C)"
                  : ann.type === "warning"
                    ? "linear-gradient(90deg, #D97706, #B45309)"
                    : ann.type === "success"
                      ? "linear-gradient(90deg, #059669, #047857)"
                      : "linear-gradient(90deg, #0644A0, #0856C8)",
              color: "#FFFFFF",
              padding: "9px 20px",
              fontSize: 13,
              fontWeight: 600,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
              position: "sticky",
              top: 0,
              zIndex: 600,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                margin: "0 auto",
              }}
            >
              <span>{ann.icon || "📢"}</span>
              <span>
                <strong>{ann.title}</strong> — {ann.message}
              </span>
            </div>
            <button
              onClick={() =>
                setDismissedAnnouncements((prev) => new Set([...prev, ann.id]))
              }
              style={{
                background: "rgba(255,255,255,0.2)",
                border: "none",
                borderRadius: "50%",
                width: 22,
                height: 22,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
                cursor: "pointer",
                fontSize: 14,
                lineHeight: 1,
              }}
              title="Dismiss announcement"
            >
              ×
            </button>
          </div>
        ))}

      {/* ── Banned Account Sticky Read-Only Notice ── */}
      {currentUser?.isBanned && (
        <div
          style={{
            background: "linear-gradient(90deg, #991B1B 0%, #DC2626 100%)",
            color: "#ffffff",
            padding: "10px 16px",
            textAlign: "center",
            fontSize: 13,
            fontWeight: 700,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            zIndex: 9999,
            boxShadow: "0 2px 10px rgba(0,0,0,0.3)",
          }}
        >
          <span style={{ fontSize: 16 }}>🚫</span>
          <span>
            <strong>Account Suspended (Read-Only Mode):</strong> Your account is
            currently suspended. You can view your past lobbies and profile
            activity, but cannot create lobbies, send requests, or chat.
          </span>
        </div>
      )}
    </>
  );
}
