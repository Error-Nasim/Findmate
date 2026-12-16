import Button from "../../ui/Button.jsx";

export default function VerifyOtpForm({
  verificationCode,
  setVerificationCode,
  loading,
  resendCooldown,
  onVerify,
  onResend,
  onBackToSignUp,
}) {
  return (
    <form
      onSubmit={onVerify}
      style={{ display: "flex", flexDirection: "column", gap: 16 }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 8,
          textAlign: "center",
        }}
      >
        <label
          style={{ fontSize: 13, color: "var(--text-muted)", fontWeight: 600 }}
        >
          Enter 6-Digit Verification Code
        </label>
        <input
          type="text"
          maxLength={6}
          value={verificationCode}
          onChange={(e) =>
            setVerificationCode(e.target.value.replace(/\D/g, ""))
          }
          placeholder="123456"
          autoFocus
          required
          style={{
            fontSize: 28,
            letterSpacing: "10px",
            textAlign: "center",
            fontFamily: "monospace",
            fontWeight: 800,
            padding: "14px 16px",
            background: "var(--bg-input)",
            border: "2px solid var(--primary-border)",
            borderRadius: 12,
            color: "var(--primary-text)",
          }}
        />
      </div>

      <div style={{ marginTop: 8 }}>
        <Button
          v="primary"
          full
          type="submit"
          disabled={loading || verificationCode.length !== 6}
        >
          {loading ? "Verifying..." : "Verify & Complete Account →"}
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
          onClick={onBackToSignUp}
          style={{
            background: "none",
            border: "none",
            color: "var(--text-muted)",
            cursor: "pointer",
            padding: 0,
          }}
        >
          ← Edit details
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
