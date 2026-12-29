import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Avatar from "../ui/Avatar.jsx";
import Button from "../ui/Button.jsx";
import Tag from "../ui/Tag.jsx";

export default function ProfileHeaderCard({
  displayedUser,
  usersList,
  ratingData,
  isSelf,
  isAuthed,
  mobile,
  onAuth,
  onOpenDM,
  onReport,
  onUpdateProfile,
  onOpenRateModal,
  toast,
}) {
  const navigate = useNavigate();

  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(displayedUser.name || "");
  const [editHandle, setEditHandle] = useState(
    displayedUser.handle?.replace(/^@/, "") || ""
  );
  const [editBio, setEditBio] = useState(displayedUser.bio || "");
  const [userTags, setUserTags] = useState(displayedUser.tags || []);
  const [newTagInput, setNewTagInput] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [editError, setEditError] = useState("");

  useEffect(() => {
    setEditName(displayedUser.name || "");
    setEditHandle(displayedUser.handle?.replace(/^@/, "") || "");
    setEditBio(displayedUser.bio || "");
    setUserTags(displayedUser.tags || []);
    setNewPassword("");
    setConfirmNewPassword("");
    setEditError("");
  }, [displayedUser, isEditing]);

  const handleAvailability = useMemo(() => {
    const clean = editHandle.trim().replace(/^@/, "").toLowerCase();
    const current = displayedUser.handle?.replace(/^@/, "").toLowerCase();
    if (!clean) return { status: "empty", message: "Username cannot be empty" };
    if (clean.length < 3)
      return { status: "invalid", message: "Min 3 characters" };
    if (clean === current)
      return { status: "current", message: "Current username" };
    const taken = (usersList || []).some(
      (u) =>
        u.handle?.replace(/^@/, "").toLowerCase() === clean &&
        u.id !== displayedUser.id &&
        u.handle?.replace(/^@/, "").toLowerCase() !== current
    );
    if (taken) {
      return { status: "taken", message: "❌ Taken" };
    }
    return { status: "available", message: "✓ Available" };
  }, [editHandle, displayedUser, usersList]);

  const handleSaveSelf = async () => {
    setEditError("");

    const cleanNewHandle = editHandle.trim().replace(/^@/, "");
    const currentHandle = displayedUser.handle?.replace(/^@/, "");

    if (!cleanNewHandle) {
      setEditError("Username cannot be empty.");
      return;
    }

    if (cleanNewHandle.length < 3) {
      setEditError("Username must be at least 3 characters long.");
      return;
    }

    if (handleAvailability.status === "taken") {
      setEditError(
        "This username is already taken. Please choose an available username."
      );
      return;
    }

    if (newPassword || confirmNewPassword) {
      if (newPassword.length < 4) {
        setEditError("New password must be at least 4 characters long.");
        return;
      }
      if (newPassword !== confirmNewPassword) {
        setEditError(
          "New passwords do not match. Please verify both password fields."
        );
        return;
      }
    }

    const updates = {
      name: editName.trim() || displayedUser.name,
      bio: editBio.trim(),
      tags: userTags,
    };

    if (
      cleanNewHandle &&
      cleanNewHandle.toLowerCase() !== currentHandle?.toLowerCase()
    ) {
      updates.handle = cleanNewHandle;
      updates.username = cleanNewHandle;
    }

    if (newPassword.trim()) {
      updates.password = newPassword.trim();
      updates.confirm_password = confirmNewPassword.trim();
    }

    try {
      if (onUpdateProfile) {
        await onUpdateProfile(updates);
      }
      displayedUser.name = updates.name;
      displayedUser.bio = updates.bio;
      displayedUser.tags = updates.tags;
      if (updates.handle) {
        displayedUser.handle = updates.handle;
        displayedUser.username = updates.handle;
      }
      setIsEditing(false);
      setNewPassword("");
      setConfirmNewPassword("");
      setEditError("");
      toast?.("Profile updated successfully!");
      if (
        updates.handle &&
        updates.handle.toLowerCase() !== currentHandle?.toLowerCase()
      ) {
        navigate(`/profile/${updates.handle}`, { replace: true });
      }
    } catch (err) {
      setEditError(err.message || "Failed to update profile.");
    }
  };

  const handleAddTag = () => {
    if (!newTagInput.trim()) return;
    const formatted = newTagInput.startsWith("#")
      ? newTagInput.trim()
      : `#${newTagInput.trim()}`;
    if (!userTags.includes(formatted)) {
      setUserTags((prev) => [...prev, formatted]);
    }
    setNewTagInput("");
  };

  const handleRemoveTag = (tag) => {
    setUserTags((prev) => prev.filter((t) => t !== tag));
  };

  return (
    <>
      {/* Avatar and Action Header */}
      <div
        style={{
          marginTop: -46,
          marginBottom: 18,
          position: "relative",
          zIndex: 10,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <div
          style={{
            background: "var(--bg-card)",
            borderRadius: "50%",
            padding: 4,
            position: "relative",
            zIndex: 10,
            display: "inline-flex",
            boxShadow:
              "0 0 0 4px var(--bg-card), 0 4px 16px rgba(0,0,0,0.12)",
          }}
        >
          <Avatar initials={displayedUser.avatar || "AN"} size={82} />
        </div>

        {/* Header Action Buttons */}
        <div
          style={{
            display: "flex",
            gap: 10,
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          {isSelf ? (
            <>
              {!isAuthed && (
                <Button v="primary" sm onClick={onAuth}>
                  Sign In to Edit
                </Button>
              )}
              {isAuthed && !isEditing && (
                <Button v="line" sm onClick={() => setIsEditing(true)}>
                  ✏️ Edit Profile
                </Button>
              )}
              {isAuthed && isEditing && (
                <>
                  <Button v="line" sm onClick={() => setIsEditing(false)}>
                    Cancel
                  </Button>
                  <Button v="primary" sm onClick={handleSaveSelf}>
                    Save Changes
                  </Button>
                </>
              )}
            </>
          ) : (
            <>
              <Button
                v="primary"
                sm
                onClick={() => {
                  if (!isAuthed && onAuth) {
                    onAuth();
                    return;
                  }
                  if (onOpenDM) {
                    onOpenDM(displayedUser);
                  } else {
                    navigate("/messages");
                  }
                }}
              >
                💬 Message
              </Button>
              <Button v="ghost" sm onClick={onOpenRateModal}>
                ⭐ Rate User
              </Button>
              <Button v="bad" sm onClick={onReport}>
                🚩 Report
              </Button>
            </>
          )}
        </div>
      </div>

      {/* User Bio / Edit Inputs */}
      {isEditing ? (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 14,
            marginBottom: 20,
          }}
        >
          {editError && (
            <div
              style={{
                padding: "10px 14px",
                background: "rgba(239, 68, 68, 0.1)",
                border: "1px solid rgba(239, 68, 68, 0.35)",
                borderRadius: 10,
                color: "#ef4444",
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              ⚠️ {editError}
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <label
              style={{
                fontSize: 13,
                color: "var(--text-muted)",
                fontWeight: 600,
              }}
            >
              Display Name
            </label>
            <input
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              placeholder="Your full name"
              style={{
                padding: "10px 14px",
                background: "var(--bg-input)",
                border: "1px solid var(--border-subtle)",
                borderRadius: 10,
                color: "var(--text-primary)",
                fontSize: 14,
                fontFamily: "var(--font-inter)",
              }}
            />
          </div>

          {/* Username / Handle with Live Availability Check */}
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <label
                style={{
                  fontSize: 13,
                  color: "var(--text-muted)",
                  fontWeight: 600,
                }}
              >
                Username / Handle
              </label>
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  color:
                    handleAvailability.status === "available"
                      ? "#10b981"
                      : handleAvailability.status === "taken"
                        ? "#ef4444"
                        : "var(--text-muted)",
                }}
              >
                {handleAvailability.message}
              </span>
            </div>
            <div
              style={{
                position: "relative",
                display: "flex",
                alignItems: "center",
              }}
            >
              <span
                style={{
                  position: "absolute",
                  left: 14,
                  color: "var(--text-muted)",
                  fontWeight: 600,
                  fontSize: 14,
                }}
              >
                @
              </span>
              <input
                value={editHandle}
                onChange={(e) =>
                  setEditHandle(e.target.value.replace(/^@/, ""))
                }
                placeholder="unique_username"
                style={{
                  width: "100%",
                  padding: "10px 14px 10px 32px",
                  background: "var(--bg-input)",
                  border: `1px solid ${
                    handleAvailability.status === "taken"
                      ? "#ef4444"
                      : handleAvailability.status === "available"
                        ? "#10b981"
                        : "var(--border-subtle)"
                  }`,
                  borderRadius: 10,
                  color: "var(--text-primary)",
                  fontSize: 14,
                  fontFamily: "var(--font-inter)",
                }}
              />
            </div>
            <span style={{ fontSize: 11, color: "var(--text-muted)" }}>
              Usernames must be unique across FindMate and at least 3
              characters.
            </span>
          </div>

          {/* Password Change Section */}
          <div
            style={{
              background: "var(--bg-surface-alt, rgba(255,255,255,0.03))",
              border: "1px solid var(--border-subtle)",
              borderRadius: 12,
              padding: "14px 16px",
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <span
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  color: "var(--text-primary)",
                }}
              >
                🔑 Change Password
              </span>
              <span style={{ fontSize: 11, color: "var(--text-muted)" }}>
                Leave both fields blank if you do not want to change your
                password.
              </span>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: mobile ? "1fr" : "1fr 1fr",
                gap: 12,
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <label
                  style={{
                    fontSize: 12,
                    color: "var(--text-muted)",
                    fontWeight: 600,
                  }}
                >
                  New Password
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New password (min 4 chars)"
                  style={{
                    padding: "9px 12px",
                    background: "var(--bg-input)",
                    border: "1px solid var(--border-subtle)",
                    borderRadius: 8,
                    color: "var(--text-primary)",
                    fontSize: 13,
                  }}
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <label
                  style={{
                    fontSize: 12,
                    color: "var(--text-muted)",
                    fontWeight: 600,
                  }}
                >
                  Password Again / Confirm
                </label>
                <input
                  type="password"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  style={{
                    padding: "9px 12px",
                    background: "var(--bg-input)",
                    border: `1px solid ${
                      confirmNewPassword && newPassword !== confirmNewPassword
                        ? "#ef4444"
                        : "var(--border-subtle)"
                    }`,
                    borderRadius: 8,
                    color: "var(--text-primary)",
                    fontSize: 13,
                  }}
                />
              </div>
            </div>
            {newPassword &&
              confirmNewPassword &&
              newPassword !== confirmNewPassword && (
                <span
                  style={{ color: "#ef4444", fontSize: 12, fontWeight: 600 }}
                >
                  ⚠️ Passwords do not match
                </span>
              )}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <label
              style={{
                fontSize: 13,
                color: "var(--text-muted)",
                fontWeight: 600,
              }}
            >
              Bio
            </label>
            <textarea
              value={editBio}
              onChange={(e) => setEditBio(e.target.value)}
              rows={3}
              style={{
                padding: "10px 14px",
                background: "var(--bg-input)",
                border: "1px solid var(--border-subtle)",
                borderRadius: 10,
                color: "var(--text-primary)",
                fontSize: 14,
                fontFamily: "var(--font-inter)",
                resize: "vertical",
              }}
            />
          </div>

          {/* Tag Editor */}
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <label
              style={{
                fontSize: 13,
                color: "var(--text-muted)",
                fontWeight: 600,
              }}
            >
              Your Tags
            </label>
            <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
              <input
                value={newTagInput}
                onChange={(e) => setNewTagInput(e.target.value)}
                onKeyDown={(e) =>
                  e.key === "Enter" && (e.preventDefault(), handleAddTag())
                }
                placeholder="Add a tag e.g. #valorant"
                style={{
                  flex: 1,
                  padding: "8px 12px",
                  background: "var(--bg-input)",
                  border: "1px solid var(--border-subtle)",
                  borderRadius: 8,
                  color: "var(--text-primary)",
                  fontSize: 13,
                }}
              />
              <Button v="line" sm onClick={handleAddTag}>
                + Add
              </Button>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {userTags.map((t) => (
                <span
                  key={t}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "4px 10px",
                    borderRadius: 16,
                    background: "var(--primary-light)",
                    border: "1px solid var(--primary-border)",
                    color: "var(--primary-text)",
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  {t}
                  <button
                    onClick={() => handleRemoveTag(t)}
                    style={{
                      background: "none",
                      border: "none",
                      color: "var(--text-muted)",
                      cursor: "pointer",
                      padding: 0,
                      fontSize: 14,
                    }}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              marginBottom: 2,
            }}
          >
            <h1
              style={{
                margin: 0,
                fontSize: 26,
                fontWeight: 900,
                color: "var(--text-primary)",
                letterSpacing: "-0.02em",
              }}
            >
              {displayedUser.name}
            </h1>
            {ratingData.average >= 4.8 && (
              <span
                title="Highly Rated Teammate"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                  background: "rgba(245,158,11,0.12)",
                  border: "1px solid rgba(245,158,11,0.3)",
                  color: "#D97706",
                  borderRadius: 16,
                  padding: "2px 8px",
                  fontSize: 11,
                  fontWeight: 800,
                }}
              >
                ★ Top Rated
              </span>
            )}
          </div>

          <div
            style={{
              fontSize: 14,
              color: "var(--primary-text)",
              marginBottom: 12,
              fontFamily: "var(--font-mono)",
              fontWeight: 600,
            }}
          >
            @{displayedUser.handle}
          </div>

          <p
            style={{
              fontSize: 14.5,
              color: "var(--text-secondary)",
              lineHeight: 1.65,
              margin: "0 0 18px",
            }}
          >
            {displayedUser.bio}
          </p>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 8,
              marginBottom: 24,
            }}
          >
            {(displayedUser.tags || []).map((t) => (
              <Tag key={t} t={t} />
            ))}
          </div>
        </>
      )}
    </>
  );
}
