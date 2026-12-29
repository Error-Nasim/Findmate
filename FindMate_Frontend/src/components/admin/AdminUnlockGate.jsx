import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../ui/Button.jsx";

export default function AdminUnlockGate({ users, onUnlockSuccess }) {
  const navigate = useNavigate();
  const [adminUsername, setAdminUsername] = useState("");
  const [adminPasscode, setAdminPasscode] = useState("");
  const [passcodeError, setPasscodeError] = useState("");

  const handleUnlockAdmin = (e) => {
    if (e) e.preventDefault();
    setPasscodeError("");
    const cleanUser = adminUsername.trim().toLowerCase().replace(/^@/, "");
    const cleanPass = adminPasscode.trim();

    if (!cleanUser) {
      setPasscodeError("Please enter your admin username.");
      return;
    }
    if (!cleanPass) {
      setPasscodeError("Please enter your admin password.");
      return;
    }

    const isNasimUser = cleanUser === "error-nasim";
    const matchedUser = users.find(
      (u) =>
        (u.handle && u.handle.toLowerCase().replace(/^@/, "") === cleanUser) ||
        (u.name && u.name.toLowerCase() === cleanUser) ||
        (u.email && u.email.toLowerCase() === cleanUser)
    );

    const isMatchAdmin =
      matchedUser &&
      (matchedUser.role === "admin" || matchedUser.role === "superadmin");
    const isLegacyAdmin = cleanUser === "admin";

    const isAuthorizedRole = isNasimUser || isMatchAdmin || isLegacyAdmin;
    const isPasswordValid =
      cleanPass === "nasimadmin" ||
      cleanPass === "1234" ||
      (matchedUser && matchedUser.password && matchedUser.password === cleanPass);

    if (isAuthorizedRole && isPasswordValid) {
      sessionStorage.setItem("findmate_admin_unlocked", "true");
      sessionStorage.setItem("findmate_admin_username", cleanUser);
      onUnlockSuccess();
    } else {
      setPasscodeError("Invalid admin username or password. Access denied.");
    }
  };

  return (
    <div
      style={{
        minHeight: "85vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px 16px",
        background: "var(--bg-canvas)",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 440,
          background: "var(--bg-card)",
          border: "1px solid var(--border-subtle)",
          borderRadius: 20,
          padding: "36px 30px",
          textAlign: "center",
          boxShadow: "0 20px 50px rgba(0,0,0,0.28)",
        }}
      >
        <div
          style={{
            width: 60,
            height: 60,
            borderRadius: 18,
            background: "rgba(239, 68, 68, 0.12)",
            border: "1px solid rgba(239, 68, 68, 0.3)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 28,
            margin: "0 auto 18px",
          }}
        >
          🔒
        </div>

        <h2
          style={{
            fontSize: 22,
            fontWeight: 800,
            margin: "0 0 8px 0",
            color: "var(--text-primary)",
          }}
        >
          Admin Portal Access
        </h2>
        <p
          style={{
            fontSize: 13,
            color: "var(--text-muted)",
            margin: "0 0 20px 0",
            lineHeight: 1.5,
          }}
        >
          This section is restricted to <strong>FindMate Administrators</strong>.
          <br />
          Only <strong>Nasim (Superadmin)</strong> or verified administrators
          can manage the platform. If you have an admin passcode, enter it below
          to unlock.
        </p>

        {passcodeError && (
          <div
            style={{
              background: "rgba(239, 68, 68, 0.15)",
              border: "1px solid rgba(239, 68, 68, 0.35)",
              borderRadius: 10,
              color: "#EF4444",
              padding: "10px 14px",
              fontSize: 13,
              fontWeight: 600,
              marginBottom: 16,
            }}
          >
            ⚠️ {passcodeError}
          </div>
        )}

        <form
          onSubmit={handleUnlockAdmin}
          style={{ display: "flex", flexDirection: "column", gap: 14 }}
        >
          <div style={{ textAlign: "left" }}>
            <label
              style={{
                fontSize: 12,
                fontWeight: 700,
                color: "var(--text-secondary)",
                marginBottom: 6,
                display: "block",
              }}
            >
              Admin Username
            </label>
            <input
              type="text"
              placeholder="Enter admin username (e.g. error-nasim)"
              value={adminUsername}
              onChange={(e) => setAdminUsername(e.target.value)}
              autoFocus
              style={{
                width: "100%",
                padding: "12px 16px",
                borderRadius: 12,
                background: "var(--bg-input)",
                border: "1px solid var(--border-subtle)",
                color: "var(--text-primary)",
                fontSize: 14,
                boxSizing: "border-box",
              }}
            />
          </div>

          <div style={{ textAlign: "left" }}>
            <label
              style={{
                fontSize: 12,
                fontWeight: 700,
                color: "var(--text-secondary)",
                marginBottom: 6,
                display: "block",
              }}
            >
              Admin Password
            </label>
            <input
              type="password"
              placeholder="Enter admin password"
              value={adminPasscode}
              onChange={(e) => setAdminPasscode(e.target.value)}
              style={{
                width: "100%",
                padding: "12px 16px",
                borderRadius: 12,
                background: "var(--bg-input)",
                border: "1px solid var(--border-subtle)",
                color: "var(--text-primary)",
                fontSize: 14,
                boxSizing: "border-box",
              }}
            />
          </div>

          <Button v="primary" full type="submit" style={{ marginTop: 6 }}>
            Unlock Admin Portal →
          </Button>

          <Button
            v="ghost"
            full
            type="button"
            onClick={() => navigate("/feed")}
          >
            Return to Feed
          </Button>
        </form>
      </div>
    </div>
  );
}
