import Button from "../../ui/Button.jsx";

export function ForgotPasswordForm({
  resetEmail,
  setResetEmail,
  loading,
  onSubmit,
  onBackToSignIn,
}) {
  return (
    <form
      onSubmit={onSubmit}
      style={{ display: "flex", flexDirection: "column", gap: 16 }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
        <label
          style={{ fontSize: 13, color: "var(--text-muted)", fontWeight: 600 }}
        >
          Your Account Email
        </label>
        <input
          type="email"
          value={resetEmail}
          onChange={(e) => setResetEmail(e.target.value)}
          placeholder="name@example.com"
          autoFocus
          required
          style={{
            padding: "11px 14px",
            background: "var(--bg-input)",
            border: "1px solid var(--border-subtle)",
            borderRadius: 10,
            color: "var(--text-primary)",
            fontSize: 14,
          }}
        />
      </div>

      <div style={{ marginTop: 6 }}>
        <Button v="primary" full type="submit" disabled={loading}>
          {loading ? "Sending reset code..." : "Send Verification Code →"}
        </Button>
      </div>

      <div style={{ textAlign: "center", fontSize: 13 }}>
        <button
          type="button"
          onClick={onBackToSignIn}
          style={{
            background: "none",
            border: "none",
            color: "var(--text-muted)",
            cursor: "pointer",
            padding: 0,
          }}
        >
          ← Back to Sign In
        </button>
      </div>
    </form>
  );
}

export function ResetPasswordForm({
  resetCode,
  setResetCode,
  resetNewPassword,
  setResetNewPassword,
  resetConfirmPassword,
  setResetConfirmPassword,
  loading,
  resendCooldown,
  onSubmit,
  onResend,
  onBackToSignIn,
}) {
  return (
    <form
      onSubmit={onSubmit}
      style={{ display: "flex", flexDirection: "column", gap: 14 }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 6,
          textAlign: "center",
        }}
      >
        <label
          style={{ fontSize: 13, color: "var(--text-muted)", fontWeight: 600 }}
        >
          6-Digit Reset Code
        </label>
        <input
          type="text"
          maxLength={6}
          value={resetCode}
          onChange={(e) => setResetCode(e.target.value.replace(/\D/g, ""))}
          placeholder="123456"
          autoFocus
          required
          style={{
            fontSize: 26,
            letterSpacing: "8px",
            textAlign: "center",
            fontFamily: "monospace",
            fontWeight: 800,
            padding: "12px 14px",
            background: "var(--bg-input)",
            border: "2px solid #EF4444",
            borderRadius: 12,
            color: "#EF4444",
          }}
        />
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
        <label
          style={{ fontSize: 13, color: "var(--text-muted)", fontWeight: 600 }}
        >
          New Password
        </label>
        <input
          type="password"
          value={resetNewPassword}
          onChange={(e) => setResetNewPassword(e.target.value)}
          placeholder="Create new password (min 4 chars)"
          required
          style={{
            padding: "10px 14px",
            background: "var(--bg-input)",
            border: "1px solid var(--border-subtle)",
            borderRadius: 10,
            color: "var(--text-primary)",
            fontSize: 14,
          }}
        />
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
        <label
          style={{ fontSize: 13, color: "var(--text-muted)", fontWeight: 600 }}
        >
          Confirm New Password
        </label>
        <input
          type="password"
          value={resetConfirmPassword}
          onChange={(e) => setResetConfirmPassword(e.target.value)}
          placeholder="Re-enter new password"
          required
          style={{
            padding: "10px 14px",
            background: "var(--bg-input)",
            border: "1px solid var(--border-subtle)",
            borderRadius: 10,
            color: "var(--text-primary)",
            fontSize: 14,
          }}
        />
      </div>

      <div style={{ marginTop: 8 }}>
        <Button
          v="primary"
          full
          type="submit"
          disabled={loading || resetCode.length !== 6}
        >
          {loading ? "Updating password..." : "Update Password & Sign In →"}
        </Button>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: 13,
          marginTop: 4,
        }}
      >
        <button
          type="button"
          onClick={onBackToSignIn}
          style={{
            background: "none",
            border: "none",
            color: "var(--text-muted)",
            cursor: "pointer",
            padding: 0,
          }}
        >
          ← Back to Sign In
        </button>

        <button
          type="button"
          onClick={onResend}
          disabled={resendCooldown > 0}
          style={{
            background: "none",
            border: "none",
            color:
              resendCooldown > 0 ? "var(--text-faint)" : "var(--primary-text)",
            fontWeight: 700,
            cursor: resendCooldown > 0 ? "default" : "pointer",
            padding: 0,
          }}
        >
          {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend Code"}
        </button>
      </div>
    </form>
  );
}
