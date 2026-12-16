import { useState, useMemo } from "react";
import Button from "../ui/Button.jsx";

export default function AuditLogTab({ auditLogs, showToast }) {
  const [auditFilter, setAuditFilter] = useState("all");
  const [auditSearch, setAuditSearch] = useState("");

  const filteredAuditLogs = useMemo(() => {
    return auditLogs.filter((log) => {
      const matchesFilter =
        auditFilter === "all" ||
        (auditFilter === "bans" &&
          (log.action === "BAN_USER" || log.action === "UNBAN_USER")) ||
        (auditFilter === "lobbies" &&
          (log.action === "DELETE_LOBBY" || log.action === "FORCE_COMPLETE")) ||
        (auditFilter === "reports" &&
          (log.action === "RESOLVE_REPORT" ||
            log.action === "DISMISS_REPORT")) ||
        (auditFilter === "tags" &&
          (log.action === "ADD_TAG" || log.action === "REMOVE_TAG")) ||
        (auditFilter === "broadcasts" && log.action === "BROADCAST");

      const query = auditSearch.toLowerCase();
      const matchesSearch =
        !query ||
        (log.details && log.details.toLowerCase().includes(query)) ||
        (log.target && log.target.toLowerCase().includes(query)) ||
        (log.admin && log.admin.toLowerCase().includes(query));

      return matchesFilter && matchesSearch;
    });
  }, [auditLogs, auditFilter, auditSearch]);

  const handleExportAuditLogs = () => {
    const dataStr =
      "data:text/json;charset=utf-8," +
      encodeURIComponent(JSON.stringify(auditLogs, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute(
      "download",
      `findmate-audit-logs-${new Date().toISOString().slice(0, 10)}.json`
    );
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast("Audit logs exported to JSON file.");
  };

  return (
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
          flexWrap: "wrap",
          gap: 12,
          marginBottom: 20,
        }}
      >
        <div>
          <h3
            style={{
              margin: "0 0 4px",
              fontSize: 18,
              fontWeight: 800,
              color: "var(--text-primary)",
            }}
          >
            Administrative Audit Trail
          </h3>
          <p style={{ margin: 0, fontSize: 13, color: "var(--text-muted)" }}>
            Cryptographically-ordered log of bans, deletes, resolves, and system
            modifications
          </p>
        </div>

        <Button v="line" sm onClick={handleExportAuditLogs}>
          📥 Export Audit Log (JSON)
        </Button>
      </div>

      {/* Filter Row */}
      <div
        style={{
          display: "flex",
          gap: 10,
          flexWrap: "wrap",
          marginBottom: 16,
        }}
      >
        <div style={{ position: "relative", minWidth: 260 }}>
          <input
            value={auditSearch}
            onChange={(e) => setAuditSearch(e.target.value)}
            placeholder="Search audit actions, admin, target…"
            style={{
              width: "100%",
              padding: "8px 12px 8px 32px",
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
          value={auditFilter}
          onChange={(e) => setAuditFilter(e.target.value)}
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
          <option value="all">All Operations</option>
          <option value="bans">Bans & Restorations</option>
          <option value="lobbies">Lobby Operations</option>
          <option value="reports">Report Actions</option>
          <option value="tags">Taxonomy Updates</option>
          <option value="broadcasts">System Broadcasts</option>
        </select>
      </div>

      {/* Audit Table */}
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
            minWidth: 860,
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
              <th style={{ padding: "12px 16px", minWidth: 150 }}>TIMESTAMP</th>
              <th style={{ padding: "12px 14px", minWidth: 120 }}>ADMIN</th>
              <th style={{ padding: "12px 14px", minWidth: 110 }}>ACTION</th>
              <th style={{ padding: "12px 14px", minWidth: 120 }}>TARGET</th>
              <th style={{ padding: "12px 16px", minWidth: 200 }}>DETAILS</th>
            </tr>
          </thead>
          <tbody>
            {filteredAuditLogs.map((log) => (
              <tr
                key={log.id}
                style={{ borderBottom: "1px solid var(--border-subtle)" }}
              >
                <td
                  style={{
                    padding: "12px 16px",
                    color: "var(--text-faint)",
                    fontSize: 12,
                  }}
                >
                  {log.timestamp}
                </td>
                <td
                  style={{
                    padding: "12px 14px",
                    fontWeight: 700,
                    color: "var(--text-primary)",
                  }}
                >
                  {log.admin}
                </td>
                <td style={{ padding: "12px 14px" }}>
                  <span
                    style={{
                      padding: "3px 8px",
                      borderRadius: 8,
                      fontSize: 11,
                      fontWeight: 800,
                      background: log.action.includes("BAN")
                        ? "rgba(239, 68, 68, 0.12)"
                        : log.action.includes("DELETE")
                          ? "rgba(239, 68, 68, 0.12)"
                          : "var(--primary-light)",
                      color:
                        log.action.includes("BAN") ||
                        log.action.includes("DELETE")
                          ? "#EF4444"
                          : "var(--primary-text)",
                    }}
                  >
                    {log.action}
                  </span>
                </td>
                <td
                  style={{
                    padding: "12px 14px",
                    fontWeight: 700,
                    color: "var(--text-secondary)",
                  }}
                >
                  {log.target}
                </td>
                <td
                  style={{
                    padding: "12px 16px",
                    color: "var(--text-muted)",
                    fontSize: 12,
                  }}
                >
                  {log.details}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
