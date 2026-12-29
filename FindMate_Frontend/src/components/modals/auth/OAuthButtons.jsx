import { GoogleIcon, DiscordIcon, FacebookIcon } from "../../ui/Icons.jsx";

export default function OAuthButtons({
  oauthLoading,
  onInitiateOAuth,
  dividerLabel = "or continue with email",
}) {
  return (
    <>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 10,
          marginBottom: 16,
        }}
      >
        <button
          type="button"
          onClick={() => onInitiateOAuth("google")}
          disabled={Boolean(oauthLoading)}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 12,
            width: "100%",
            padding: "11px 16px",
            borderRadius: 12,
            background: "#ffffff",
            color: "#1f2937",
            border: "1px solid #d1d5db",
            fontSize: 14,
            fontWeight: 600,
            cursor: oauthLoading ? "not-allowed" : "pointer",
            boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
          }}
        >
          <GoogleIcon size={18} />
          <span>
            {oauthLoading === "google"
              ? "Connecting to Google..."
              : "Continue with Google"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onInitiateOAuth("discord")}
          disabled={Boolean(oauthLoading)}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 12,
            width: "100%",
            padding: "11px 16px",
            borderRadius: 12,
            background: "#5865F2",
            color: "#ffffff",
            border: "1px solid rgba(255,255,255,0.15)",
            fontSize: 14,
            fontWeight: 600,
            cursor: oauthLoading ? "not-allowed" : "pointer",
          }}
        >
          <DiscordIcon size={18} />
          <span>
            {oauthLoading === "discord"
              ? "Connecting to Discord..."
              : "Continue with Discord"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onInitiateOAuth("facebook")}
          disabled={Boolean(oauthLoading)}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 12,
            width: "100%",
            padding: "11px 16px",
            borderRadius: 12,
            background: "#1877F2",
            color: "#ffffff",
            border: "1px solid rgba(255,255,255,0.15)",
            fontSize: 14,
            fontWeight: 600,
            cursor: oauthLoading ? "not-allowed" : "pointer",
          }}
        >
          <FacebookIcon size={18} />
          <span>
            {oauthLoading === "facebook"
              ? "Connecting to Facebook..."
              : "Continue with Facebook"}
          </span>
        </button>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          margin: "16px 0 18px 0",
          color: "var(--text-muted)",
          fontSize: 11,
          fontWeight: 700,
          textTransform: "uppercase",
          letterSpacing: "0.05em",
        }}
      >
        <div style={{ flex: 1, height: 1, background: "var(--border-subtle)" }} />
        <span style={{ padding: "0 10px" }}>{dividerLabel}</span>
        <div style={{ flex: 1, height: 1, background: "var(--border-subtle)" }} />
      </div>
    </>
  );
}
