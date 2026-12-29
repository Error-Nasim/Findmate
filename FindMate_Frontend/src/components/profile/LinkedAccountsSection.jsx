import { useState, useMemo } from "react";
import { GoogleIcon, DiscordIcon, FacebookIcon } from "../ui/Icons.jsx";
import { api } from "../../api/index.js";

export default function LinkedAccountsSection({
  displayedUser,
  isSelf,
  onUpdateProfile,
  toast,
}) {
  const [oauthLoading, setOauthLoading] = useState(null);

  const displayLinkedAccounts = useMemo(() => {
    const list = Array.isArray(displayedUser?.linkedAccounts)
      ? displayedUser.linkedAccounts
      : [];
    const g = list.find((a) => a.id === "google");
    const d = list.find((a) => a.id === "discord");
    const f = list.find((a) => a.id === "facebook");
    const p = (displayedUser?.provider || "").toLowerCase();

    return [
      {
        id: "google",
        label: "Google",
        connected:
          g !== undefined
            ? Boolean(g.connected)
            : p === "google" ||
              Boolean(displayedUser?.email && displayedUser.email.includes("gmail")),
      },
      {
        id: "discord",
        label: "Discord",
        connected: d !== undefined ? Boolean(d.connected) : p === "discord",
      },
      {
        id: "facebook",
        label: "Facebook",
        connected: f !== undefined ? Boolean(f.connected) : p === "facebook",
      },
    ];
  }, [displayedUser]);

  const handleConnectOAuth = async (provider) => {
    if (!isSelf) return;
    setOauthLoading(provider);
    try {
      let clientId = "";
      let redirectUri =
        import.meta.env.VITE_OAUTH_REDIRECT_URI ||
        `${window.location.origin}/auth/callback`;

      try {
        const config = await api.getOAuthConfig();
        if (config && config[provider]) {
          clientId = config[provider].clientId || "";
        }
        if (config && config.redirectUri) {
          redirectUri = config.redirectUri;
        }
      } catch (confErr) {
        console.warn(
          "[ProfilePage] Failed to fetch backend OAuth config:",
          confErr.message
        );
      }

      if (!clientId) {
        if (provider === "google")
          clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";
        else if (provider === "discord")
          clientId = import.meta.env.VITE_DISCORD_CLIENT_ID || "";
        else if (provider === "facebook")
          clientId = import.meta.env.VITE_FACEBOOK_APP_ID || "";
      }

      if (!clientId) {
        toast?.(
          `Please configure ${provider.toUpperCase()} credentials in settings or environment.`
        );
        setOauthLoading(null);
        return;
      }

      sessionStorage.setItem("findmate_linking_account", "true");
      sessionStorage.setItem(
        "findmate_linking_handle",
        displayedUser?.handle || ""
      );
      sessionStorage.setItem("findmate_oauth_provider", provider);
      const state = `${provider}_${Math.random().toString(36).substring(2, 12)}_${Date.now()}`;
      sessionStorage.setItem("findmate_oauth_state", state);

      let authUrl = "";
      if (provider === "google") {
        authUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${encodeURIComponent(clientId)}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${encodeURIComponent("openid email profile")}&access_type=offline&state=${encodeURIComponent(state)}&prompt=select_account`;
      } else if (provider === "discord") {
        authUrl = `https://discord.com/api/oauth2/authorize?client_id=${encodeURIComponent(clientId)}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${encodeURIComponent("identify email")}&state=${encodeURIComponent(state)}`;
      } else if (provider === "facebook") {
        authUrl = `https://www.facebook.com/v19.0/dialog/oauth?client_id=${encodeURIComponent(clientId)}&redirect_uri=${encodeURIComponent(redirectUri)}&state=${encodeURIComponent(state)}&scope=public_profile`;
      }

      window.location.href = authUrl;
    } catch (err) {
      toast?.(`Could not start ${provider} linking: ${err.message}`);
      setOauthLoading(null);
    }
  };

  const handleToggleOrConnectAccount = async (id, isConnected) => {
    if (!isSelf) return;
    if (!isConnected) {
      await handleConnectOAuth(id);
    } else {
      const updated = displayLinkedAccounts.map((a) =>
        a.id === id ? { ...a, connected: false } : a
      );
      if (onUpdateProfile) {
        onUpdateProfile({ linkedAccounts: updated });
      }
      toast?.(
        `${id.charAt(0).toUpperCase() + id.slice(1)} account disconnected.`
      );
    }
  };

  const renderIcon = (id) => {
    if (id === "google") return <GoogleIcon size={18} />;
    if (id === "discord") return <DiscordIcon size={18} />;
    if (id === "facebook") return <FacebookIcon size={18} />;
    return null;
  };

  return (
    <div style={{ marginBottom: 24 }}>
      <div
        style={{
          fontSize: 12,
          fontWeight: 700,
          color: "var(--text-faint)",
          marginBottom: 12,
          letterSpacing: "0.08em",
        }}
      >
        CONNECTED ACCOUNTS (REAL-TIME AUTH)
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {displayLinkedAccounts.map((account) => (
          <div
            key={account.id}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "12px 16px",
              background: "var(--bg-surface-alt)",
              border: account.connected
                ? "1px solid rgba(16, 185, 129, 0.4)"
                : "1px solid var(--border-subtle)",
              borderRadius: 12,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                fontSize: 14,
                color: "var(--text-primary)",
                fontWeight: 600,
              }}
            >
              {renderIcon(account.id)}
              <span>{account.label}</span>
            </div>
            {isSelf ? (
              <button
                onClick={() =>
                  handleToggleOrConnectAccount(account.id, account.connected)
                }
                disabled={oauthLoading === account.id}
                style={{
                  background: account.connected
                    ? "rgba(16,185,129,0.1)"
                    : "var(--primary-light)",
                  border: account.connected
                    ? "1px solid rgba(16,185,129,0.3)"
                    : "1px solid var(--primary-border)",
                  borderRadius: 8,
                  padding: "5px 12px",
                  color: account.connected ? "#10B981" : "#0856C8",
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: oauthLoading === account.id ? "wait" : "pointer",
                  fontFamily: "var(--font-inter)",
                  transition: "all 0.15s ease",
                }}
              >
                {oauthLoading === account.id
                  ? "Connecting..."
                  : account.connected
                    ? "✓ Connected"
                    : "Connect →"}
              </button>
            ) : (
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  color: account.connected ? "#10B981" : "var(--text-muted)",
                }}
              >
                {account.connected ? "✓ Verified" : "Not linked"}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
