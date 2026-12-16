import Button from "../../ui/Button.jsx";
import OAuthButtons from "./OAuthButtons.jsx";

const INTEREST_OPTIONS = [
  "#gaming",
  "#coding",
  "#sports",
  "#study",
  "#fitness",
  "#music",
];

export default function SignUpForm({
  formData,
  setFormData,
  selectedInterests,
  onToggleInterest,
  loading,
  oauthLoading,
  onInitiateOAuth,
  onSignUpRequest,
  onSwitchToSignIn,
}) {
  return (
    <>
      <OAuthButtons
        oauthLoading={oauthLoading}
        onInitiateOAuth={onInitiateOAuth}
        dividerLabel="or sign up with email"
      />

      <form
        onSubmit={onSignUpRequest}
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
            Display Name
          </label>
          <input
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g. Abu Nasim"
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
            Username / Handle
          </label>
          <input
            value={formData.username}
            onChange={(e) =>
              setFormData({ ...formData, username: e.target.value })
            }
            placeholder="e.g. Error-nasim"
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
            Email Address
          </label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) =>
              setFormData({ ...formData, email: e.target.value })
            }
            placeholder="you@example.com"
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
            placeholder="Create a password (min 4 chars)"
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
            Confirm Password
          </label>
          <input
            type="password"
            value={formData.confirmPassword}
            onChange={(e) =>
              setFormData({ ...formData, confirmPassword: e.target.value })
            }
            placeholder="Re-enter password"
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

        {/* Interest tags */}
        <div style={{ marginTop: 4 }}>
          <div
            style={{
              fontSize: 13,
              color: "var(--text-muted)",
              fontWeight: 600,
              marginBottom: 8,
            }}
          >
            Pick your interests
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {INTEREST_OPTIONS.map((tag) => {
              const isSelected = selectedInterests.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => onToggleInterest(tag)}
                  style={{
                    padding: "5px 12px",
                    borderRadius: 20,
                    background: isSelected
                      ? "var(--primary-light)"
                      : "var(--bg-surface-alt)",
                    border: `1px solid ${isSelected ? "var(--primary-border)" : "var(--border-subtle)"}`,
                    color: isSelected
                      ? "var(--primary-text)"
                      : "var(--text-muted)",
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ marginTop: 12 }}>
          <Button v="primary" full type="submit" disabled={loading}>
            {loading
              ? "Sending verification code..."
              : "Continue with Email Verification →"}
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
        Already have an account?{" "}
        <button
          type="button"
          onClick={onSwitchToSignIn}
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
          Sign In
        </button>
      </div>
    </>
  );
}
