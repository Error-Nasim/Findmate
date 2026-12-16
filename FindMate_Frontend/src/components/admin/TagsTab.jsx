import { useState, useMemo } from "react";
import Button from "../ui/Button.jsx";

export default function TagsTab({
  tags,
  lobbies,
  users,
  onAddTag,
  onRemoveTag,
  setConfirmModalData,
  showToast,
}) {
  const [newTagInput, setNewTagInput] = useState("");
  const [newTagCategory, setNewTagCategory] = useState("Gaming");
  const [tagSearch, setTagSearch] = useState("");

  const tagUsageStats = useMemo(() => {
    const stats = {};
    tags.forEach((t) => {
      stats[t] = { lobbiesCount: 0, usersCount: 0 };
    });

    lobbies.forEach((l) => {
      (l.tags || []).forEach((t) => {
        if (!stats[t]) stats[t] = { lobbiesCount: 0, usersCount: 0 };
        stats[t].lobbiesCount++;
      });
    });

    users.forEach((u) => {
      (u.tags || []).forEach((t) => {
        if (!stats[t]) stats[t] = { lobbiesCount: 0, usersCount: 0 };
        stats[t].usersCount++;
      });
    });

    return stats;
  }, [tags, lobbies, users]);

  const handleAddNewTag = () => {
    if (!newTagInput.trim()) return;
    const clean = newTagInput.trim();
    const formatted = clean.startsWith("#")
      ? clean.toLowerCase()
      : `#${clean.toLowerCase()}`;
    if (tags.includes(formatted)) {
      showToast(`Tag ${formatted} already exists!`);
      return;
    }
    if (onAddTag) {
      onAddTag(formatted);
    }
    setNewTagInput("");
    showToast(`Official tag ${formatted} added to ${newTagCategory}`);
  };

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
        gap: 24,
      }}
    >
      {/* Left: Add Tag & Governance */}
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
          Create Official Tag
        </h3>
        <p
          style={{
            margin: "0 0 18px",
            fontSize: 13,
            color: "var(--text-muted)",
          }}
        >
          Curate canonical interest tags to improve matching score accuracy
          across lobbies.
        </p>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 12,
            marginBottom: 18,
          }}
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
              Hashtag String
            </label>
            <input
              value={newTagInput}
              onChange={(e) => setNewTagInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddNewTag()}
              placeholder="e.g. #hackathon or #machinelearning"
              style={{
                width: "100%",
                padding: "10px 14px",
                background: "var(--bg-input)",
                border: "1px solid var(--border-subtle)",
                borderRadius: 10,
                color: "var(--text-primary)",
                fontSize: 13,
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
              Primary Domain
            </label>
            <select
              value={newTagCategory}
              onChange={(e) => setNewTagCategory(e.target.value)}
              style={{
                width: "100%",
                padding: "10px 14px",
                background: "var(--bg-input)",
                border: "1px solid var(--border-subtle)",
                borderRadius: 10,
                color: "var(--text-primary)",
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              <option value="Gaming">Gaming</option>
              <option value="Coding">Coding</option>
              <option value="Sports">Sports</option>
              <option value="Study">Study</option>
              <option value="Fitness">Fitness</option>
              <option value="Music">Music</option>
            </select>
          </div>

          <Button v="primary" onClick={handleAddNewTag}>
            + Add Official Tag
          </Button>
        </div>

        <div
          style={{
            padding: "12px 14px",
            background: "var(--bg-surface-alt)",
            borderRadius: 10,
            fontSize: 12,
            color: "var(--text-muted)",
          }}
        >
          💡 <strong>Taxonomy Tip:</strong> Tags starting with '#' are indexed
          automatically. Deleting a tag does not delete historical lobbies, but
          removes it from suggestions.
        </div>
      </div>

      {/* Right: Active Tags & Usage Counters */}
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
            Curated Tags & Live Usage
          </h3>
          <span
            style={{
              fontSize: 12,
              color: "var(--primary-text)",
              fontWeight: 700,
            }}
          >
            {tags.length} Official
          </span>
        </div>
        <p
          style={{
            margin: "0 0 16px",
            fontSize: 13,
            color: "var(--text-muted)",
          }}
        >
          Tags currently registered with real-time usage metrics
        </p>

        <div style={{ marginBottom: 14 }}>
          <input
            value={tagSearch}
            onChange={(e) => setTagSearch(e.target.value)}
            placeholder="Filter tags…"
            style={{
              width: "100%",
              padding: "8px 12px",
              background: "var(--bg-input)",
              border: "1px solid var(--border-subtle)",
              borderRadius: 8,
              fontSize: 12,
              color: "var(--text-primary)",
            }}
          />
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 10,
            maxHeight: 380,
            overflowY: "auto",
          }}
        >
          {tags
            .filter(
              (t) =>
                !tagSearch || t.toLowerCase().includes(tagSearch.toLowerCase())
            )
            .map((t) => {
              const stat = tagUsageStats[t] || {
                lobbiesCount: 0,
                usersCount: 0,
              };
              return (
                <div
                  key={t}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "6px 12px",
                    background: "var(--bg-surface-alt)",
                    border: "1px solid var(--border-subtle)",
                    borderRadius: 20,
                    fontSize: 12,
                    fontFamily: "var(--font-mono)",
                  }}
                >
                  <span
                    style={{ fontWeight: 800, color: "var(--primary-text)" }}
                  >
                    {t}
                  </span>
                  <span
                    title={`${stat.lobbiesCount} lobbies, ${stat.usersCount} users`}
                    style={{
                      fontSize: 10,
                      background: "var(--border-subtle)",
                      padding: "1px 6px",
                      borderRadius: 10,
                      color: "var(--text-muted)",
                      fontWeight: 700,
                    }}
                  >
                    {stat.lobbiesCount}L • {stat.usersCount}U
                  </span>
                  <button
                    onClick={() => {
                      setConfirmModalData({
                        title: `Remove Tag "${t}"?`,
                        message: `Remove this tag from platform taxonomy? Existing lobbies will retain their tags.`,
                        confirmText: "Remove Tag",
                        isDanger: false,
                        onConfirm: () => {
                          if (onRemoveTag) onRemoveTag(t);
                          setConfirmModalData(null);
                        },
                      });
                    }}
                    style={{
                      background: "none",
                      border: "none",
                      color: "var(--text-muted)",
                      cursor: "pointer",
                      padding: 0,
                      fontSize: 13,
                      lineHeight: 1,
                    }}
                  >
                    ×
                  </button>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
