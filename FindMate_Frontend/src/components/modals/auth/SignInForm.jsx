import Button from "../../ui/Button.jsx";
import OAuthButtons from "./OAuthButtons.jsx";

export default function SignInForm({
  formData,
  setFormData,
  loading,
  oauthLoading,
  onInitiateOAuth,
  onSignIn,
  onForgotPasswordClick,
  onSwitchToSignUp,
}) {
  return (
    <>
      <OAuthButtons
        oauthLoading={oauthLoading}
        onInitiateOAuth={onInitiateOAuth}
        dividerLabel="or continue with email"
      />

      <form
        onSubmit={onSignIn}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 14,
          marginBottom: 18,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
          <label
            style={{
              fontSize: 13,
              color: "var(--text-muted)",
              fontWeight: 600,
            }}
          >
            Email or Username
          </label>
          <input
            type="text"
            value={formData.email}
            onChange={(e) =>
              setFormData({ ...formData, email: e.target.value })
            }
            placeholder="Error-nasim or nasim@findmate.local"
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
            style={{
              fontSize: 13,
              color: "var(--text-muted)",
              fontWeight: 600,
            }}
          >
            Password
          </label>
          <input
            type="password"
            value={formData.password}
            onChange={(e) =>
              setFormData({ ...formData, password: e.target.value })
            }
            placeholder="Enter password"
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
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              marginTop: 4,
            }}
          >
            <button
              type="button"
              onClick={onForgotPasswordClick}
              style={{
                background: "none",
                border: "none",
                color: "var(--primary-text)",
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
                padding: 0,
              }}
            >
              Forgot password?
            </button>
          </div>
        </div>

        <div style={{ marginTop: 8 }}>
          <Button v="primary" full type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign In →"}
          </Button>
        </div>
      </form>

      <div
        style={{
          textAlign: "center",
          fontSize: 13,
          color: "var(--text-muted)",
        }}
      >
        Don't have an account?{" "}
        <button
          type="button"
          onClick={onSwitchToSignUp}
          style={{
            background: "none",
            border: "none",
            color: "var(--primary-text)",
            cursor: "pointer",
            fontWeight: 700,
            fontSize: 13,
            padding: 0,
          }}
        >
          Sign Up
        </button>
      </div>
    </>
  );
}
