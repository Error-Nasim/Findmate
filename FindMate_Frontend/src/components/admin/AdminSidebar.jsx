import { useNavigate } from "react-router-dom";
import Avatar from "../ui/Avatar.jsx";

export default function AdminSidebar({
  navItems,
  activeTab,
  onSelectTab,
  currentUser,
}) {
  const navigate = useNavigate();

  return (
    <aside
      className="admin-sidebar"
      style={{
        width: 260,
        flexShrink: 0,
        background: "var(--bg-card)",
        border: "1px solid var(--border-subtle)",
        borderRadius: 18,
        padding: "20px 14px",
        boxShadow: "var(--card-shadow)",
        position: "sticky",
        top: 24,
        display: "flex",
        flexDirection: "column",
        gap: 20,
      }}
    >
      {/* Sidebar Header / Brand */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: "0 6px 16px",
          borderBottom: "1px solid var(--border-subtle)",
        }}
      >
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: 10,
            background: "var(--primary)",
            color: "#FFFFFF",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 22,
            boxShadow: "none",
          }}
        >
          🛡️
        </div>
        <div>
          <div
            style={{
              fontWeight: 900,
              fontSize: 16,
              color: "var(--text-primary)",
              letterSpacing: "-0.02em",
            }}
          >
            FindMate Admin
          </div>
          <div
            style={{
              fontSize: 11,
              color: "var(--primary-text)",
              fontWeight: 800,
              letterSpacing: "0.04em",
            }}
          >
            CONTROL CONSOLE
          </div>
        </div>
      </div>

      {/* Navigation Items List */}
      <div>
        <div
          style={{
            fontSize: 11,
            fontWeight: 800,
            color: "var(--text-faint)",
            letterSpacing: "0.06em",
            padding: "0 8px 8px",
            textTransform: "uppercase",
          }}
        >
          Navigation
        </div>

        <nav style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  width: "100%",
                  padding: "10px 12px",
                  borderRadius: 10,
                  background: isActive ? "var(--primary-light)" : "transparent",
                  color: isActive ? "var(--primary-text)" : "var(--text-secondary)",
                  border: isActive
                    ? "1px solid var(--primary-border)"
                    : "1px solid transparent",
                  fontSize: 13,
                  fontWeight: isActive ? 800 : 600,
                  cursor: "pointer",
                  transition: "all 0.15s ease",
                  textAlign: "left",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 16 }}>{item.icon}</span>
                  <span>{item.label}</span>
                </div>
                {item.badge !== null && item.badge !== undefined && (
                  <span
                    style={{
                      padding: "2px 7px",
                      borderRadius: 10,
                      fontSize: 11,
                      fontWeight: 800,
                      background:
                        item.badgeColor ||
                        (isActive ? "var(--primary)" : "var(--border-subtle)"),
                      color:
                        item.badgeColor || isActive
                          ? "#FFFFFF"
                          : "var(--text-muted)",
                    }}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Footer Section */}
      <div
        style={{
          marginTop: "auto",
          paddingTop: 16,
          borderTop: "1px solid var(--border-subtle)",
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "8px 10px",
            background: "var(--bg-surface-alt)",
            borderRadius: 10,
          }}
        >
          <Avatar initials={currentUser?.avatar || "AD"} size={30} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontWeight: 800,
                fontSize: 12,
                color: "var(--text-primary)",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {currentUser?.name || "Admin"}
            </div>
            <div style={{ fontSize: 11, color: "var(--text-muted)" }}>
              @{currentUser?.handle || "admin"}
            </div>
          </div>
          <span
            title="Active Root Administrator"
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              background: "#10B981",
              display: "inline-block",
            }}
          />
        </div>

        <button
          onClick={() => navigate("/feed")}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            padding: "9px 12px",
            background: "transparent",
            border: "1px solid var(--border-subtle)",
            borderRadius: 10,
            color: "var(--text-secondary)",
            fontSize: 12,
            fontWeight: 700,
            cursor: "pointer",
            transition: "all 0.15s ease",
          }}
        >
          ← Return to Main App
        </button>
      </div>
    </aside>
  );
}
