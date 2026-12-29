// AuthModal — Sign In / Sign Up modal shell with Email Verification & Password Reset
// Composes modular auth forms in ./auth/

import { useState, useEffect } from "react";
import { api } from "../../api/index.js";
import SignInForm from "./auth/SignInForm.jsx";
import SignUpForm from "./auth/SignUpForm.jsx";
import VerifyOtpForm from "./auth/VerifyOtpForm.jsx";
import {
  ForgotPasswordForm,
  ResetPasswordForm,
} from "./auth/PasswordResetForms.jsx";

export default function AuthModal({
  onClose,
  onSuccess,
  view: initialView = "signup",
  setView: externalSetView,
}) {
  const [view, setView] = useState(initialView);

  useEffect(() => {
    setView(initialView);
  }, [initialView]);

  const changeView = (nextView) => {
    setView(nextView);
    if (typeof externalSetView === "function") {
      externalSetView(nextView);
    }
  };

  const [selectedInterests, setSelectedInterests] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [verificationCode, setVerificationCode] = useState("");
  const [resetEmail, setResetEmail] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [resetNewPassword, setResetNewPassword] = useState("");
  const [resetConfirmPassword, setResetConfirmPassword] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);

  const [errorMsg, setErrorMsg] = useState("");
  const [infoMsg, setInfoMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(null);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const clearMessages = () => {
    setErrorMsg("");
    setInfoMsg("");
  };

  const toggleInterest = (tag) => {
    setSelectedInterests((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleInitiateOAuth = async (provider, overrideClientId = "") => {
    clearMessages();
    setOauthLoading(provider);

    try {
      let clientId = overrideClientId?.trim();
      let redirectUri =
        import.meta.env.VITE_OAUTH_REDIRECT_URI ||
        `${window.location.origin}/auth/callback`;

      if (!clientId) {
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
            "[AuthModal] Failed to fetch backend OAuth config:",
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
      }

      if (!clientId) {
        setErrorMsg(
          `${provider.toUpperCase()} OAuth client ID is not configured in environment.`
        );
        setOauthLoading(null);
        return;
      }

      const state = `${provider}_${Math.random().toString(36).substring(2, 12)}_${Date.now()}`;
      sessionStorage.setItem("findmate_oauth_state", state);
      sessionStorage.setItem("findmate_oauth_provider", provider);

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
      setErrorMsg(
        err.message || `Failed to initiate ${provider} authentication`
      );
      setOauthLoading(null);
    }
  };

  const handleSignIn = async (e) => {
    if (e) e.preventDefault();
    clearMessages();
    setLoading(true);

    try {
      const query = formData.email || formData.username;
      if (!query) {
        setErrorMsg("Please enter your email or handle.");
        return;
      }
      if (!formData.password) {
        setErrorMsg("Please enter your password.");
        return;
      }

      const res = await api.login({
        emailOrHandle: query,
        password: formData.password,
      });

      onSuccess(res.user, res.token);
    } catch (err) {
      setErrorMsg(
        err.message || "Sign in failed. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSignUpRequest = async (e) => {
    if (e) e.preventDefault();
    clearMessages();
    setLoading(true);

    try {
      const cleanName = formData.name.trim();
      const cleanUsername = formData.username.trim().replace(/^@/, "");
      const cleanEmail = formData.email.trim();

      if (!cleanName || !cleanUsername) {
        setErrorMsg("Name and username are required.");
        return;
      }
      if (cleanUsername.length < 3) {
        setErrorMsg("Username must be at least 3 characters long.");
        return;
      }
      if (!cleanEmail) {
        setErrorMsg("Email address is required.");
        return;
      }

      const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
      if (!emailRegex.test(cleanEmail)) {
        setErrorMsg("Please enter a valid email address (e.g. name@domain.com).");
        return;
      }
      if (!formData.password) {
        setErrorMsg("Password is required.");
        return;
      }
      if (formData.password.length < 4) {
        setErrorMsg("Password must be at least 4 characters long.");
        return;
      }
      if (formData.password !== formData.confirmPassword) {
        setErrorMsg("Passwords do not match. Please verify your password.");
        return;
      }

      const res = await api.requestSignupVerification({
        name: cleanName,
        username: cleanUsername,
        email: cleanEmail,
        password: formData.password,
        confirmPassword: formData.confirmPassword,
        tags:
          selectedInterests.length > 0
            ? selectedInterests
            : ["#gaming", "#coding"],
      });

      changeView("verify-signup");
      setVerificationCode("");
      setResendCooldown(60);
      setInfoMsg(
        res?.message ||
          `We sent a 6-digit verification code to ${cleanEmail}. Check your inbox or spam folder.`
      );
    } catch (err) {
      setErrorMsg(err.message || "Failed to initiate registration.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifySignup = async (e) => {
    if (e) e.preventDefault();
    clearMessages();

    const code = verificationCode.trim();
    if (!code || code.length !== 6) {
      setErrorMsg("Please enter the complete 6-digit verification code.");
      return;
    }

    setLoading(true);
    try {
      const res = await api.verifySignupCode(formData.email.trim(), code);
      onSuccess(res.user, res.token);
    } catch (err) {
      setErrorMsg(err.message || "Verification code is incorrect or expired.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    if (e) e.preventDefault();
    clearMessages();

    const targetEmail = (resetEmail || formData.email).trim();
    if (!targetEmail) {
      setErrorMsg("Please enter your account email address.");
      return;
    }

    setLoading(true);
    try {
      const res = await api.forgotPassword(targetEmail);
      setResetEmail(targetEmail);
      changeView("reset-password");
      setResetCode("");
      setResendCooldown(60);
      setInfoMsg(
        res?.message ||
          `We sent a 6-digit password reset code to ${targetEmail}. Check your inbox or spam folder.`
      );
    } catch (err) {
      setErrorMsg(
        err.message || "Could not send reset code. Please check your email address."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    if (e) e.preventDefault();
    clearMessages();

    const targetEmail = (resetEmail || formData.email).trim();
    if (!targetEmail) {
      setErrorMsg("Email address is missing. Please return to Forgot Password.");
      return;
    }

    const code = resetCode.trim();
    if (!code || code.length !== 6) {
      setErrorMsg("Please enter the 6-digit reset code.");
      return;
    }
    if (!resetNewPassword || resetNewPassword.length < 4) {
      setErrorMsg("New password must be at least 4 characters long.");
      return;
    }
    if (resetNewPassword !== resetConfirmPassword) {
      setErrorMsg("Passwords do not match. Please re-enter identical passwords.");
      return;
    }

    setLoading(true);
    try {
      await api.resetPassword({
        email: targetEmail,
        code,
        newPassword: resetNewPassword,
        confirmPassword: resetConfirmPassword,
      });

      changeView("signin");
      setFormData((prev) => ({ ...prev, email: targetEmail, password: "" }));
      setResetCode("");
      setResetNewPassword("");
      setResetConfirmPassword("");
      setInfoMsg(
        "Password has been reset successfully! Please sign in with your new password."
      );
    } catch (err) {
      setErrorMsg(
        err.message || "Failed to reset password. Please check the code."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async (type = "signup") => {
    if (resendCooldown > 0) return;
    clearMessages();

    const targetEmail = (
      type === "signup" ? formData.email : resetEmail
    ).trim();
    if (!targetEmail) {
      setErrorMsg("Missing recipient email address.");
      return;
    }

    try {
      await api.resendVerificationCode(targetEmail, type);
      setResendCooldown(60);
      setInfoMsg(
        `A fresh 6-digit code was sent to ${targetEmail}. Check your inbox or spam folder.`
      );
    } catch (err) {
      setErrorMsg(err.message || "Failed to resend code.");
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.65)",
        backdropFilter: "blur(6px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1200,
        padding: 20,
      }}
      onClick={onClose}
    >
      <div
        className="modal-in"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: 460,
          background: "var(--bg-canvas)",
          backgroundImage: "var(--paper-texture)",
          backgroundSize: "224px 224px",
          borderRadius: 8,
          border: "1.5px solid var(--border-ink)",
          boxShadow: "0 24px 60px rgba(0,0,0,0.28)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            padding: "26px 30px",
            maxHeight: "90vh",
            overflowY: "auto",
          }}
        >
          {/* Close button */}
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button
              onClick={onClose}
              aria-label="Close modal"
              style={{
                background: "none",
                border: "none",
                color: "var(--text-muted)",
                fontSize: 24,
                cursor: "pointer",
                padding: 0,
                lineHeight: 1,
              }}
            >
              ×
            </button>
          </div>

          {/* Header */}
          <div style={{ textAlign: "center", marginBottom: 20 }}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                width: 48,
                height: 48,
                borderRadius: 8,
                background: "var(--primary)",
                color: "#FFFFFF",
                border: "1.5px solid var(--border-ink)",
                marginBottom: 12,
              }}
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 28 28"
                fill="none"
                aria-hidden="true"
              >
                <g transform="rotate(-38 14 14)">
                  <path
                    d="M4 8.5C4 7.67 4.67 7 5.5 7H22.5C23.33 7 24 7.67 24 8.5V11.4C22.65 11.64 21.65 12.71 21.65 14C21.65 15.29 22.65 16.36 24 16.6V19.5C24 20.33 23.33 21 22.5 21H5.5C4.67 21 4 20.33 4 19.5V16.6C5.35 16.36 6.35 15.29 6.35 14C6.35 12.71 5.35 11.64 4 11.4V8.5Z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  <line
                    x1="15.5"
                    y1="8.5"
                    x2="15.5"
                    y2="19.5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeDasharray="2 2"
                  />
                </g>
              </svg>
            </div>
            <h2
              style={{
                fontFamily: "var(--font-display)",
                fontSize: 28,
                fontWeight: 400,
                letterSpacing: "0.01em",
                textTransform: "uppercase",
                margin: "0 0 6px 0",
                color: "var(--text-primary)",
              }}
            >
              {view === "signin"
                ? "Welcome Back"
                : view === "signup"
                  ? "Join FindMate"
                  : view === "verify-signup"
                    ? "Verify Your Email"
                    : view === "forgot-password"
                      ? "Reset Your Password"
                      : "Enter Reset Code"}
            </h2>
            <p
              style={{
                fontSize: 13.5,
                color: "var(--text-secondary)",
                margin: 0,
              }}
            >
              {view === "signin"
                ? "Sign in to access your campus lobbies & squad chats"
                : view === "signup"
                  ? "Find vetted teammates for coursework, coding, gaming, and sports"
                  : view === "verify-signup"
                    ? `Enter the 6-digit code sent to ${formData.email || "your email"}`
                    : view === "forgot-password"
                      ? "Enter your email to receive a password recovery code"
                      : `Enter the 6-digit code sent to ${resetEmail || "your email"}`}
            </p>
          </div>

          {infoMsg && (
            <div
              style={{
                background: "var(--primary-light)",
                border: "1px solid var(--primary-border)",
                borderRadius: 7,
                color: "var(--primary-text)",
                padding: "10px 14px",
                fontSize: 13,
                marginBottom: 16,
                fontWeight: 600,
                textAlign: "center",
              }}
            >
              ℹ️ {infoMsg}
            </div>
          )}

          {errorMsg && (
            <div
              style={{
                background: "rgba(239, 68, 68, 0.15)",
                border: "1px solid rgba(239, 68, 68, 0.4)",
                borderRadius: 10,
                color: "#EF4444",
                padding: "10px 14px",
                fontSize: 13,
                marginBottom: 16,
                fontWeight: 600,
                textAlign: "center",
              }}
            >
              ⚠️ {errorMsg}
            </div>
          )}

          {view === "signin" && (
            <SignInForm
              formData={formData}
              setFormData={setFormData}
              loading={loading}
              oauthLoading={oauthLoading}
              onInitiateOAuth={handleInitiateOAuth}
              onSignIn={handleSignIn}
              onForgotPasswordClick={() => {
                setResetEmail(formData.email || "");
                changeView("forgot-password");
                clearMessages();
              }}
              onSwitchToSignUp={() => {
                changeView("signup");
                clearMessages();
              }}
            />
          )}

          {view === "signup" && (
            <SignUpForm
              formData={formData}
              setFormData={setFormData}
              selectedInterests={selectedInterests}
              onToggleInterest={toggleInterest}
              loading={loading}
              oauthLoading={oauthLoading}
              onInitiateOAuth={handleInitiateOAuth}
              onSignUpRequest={handleSignUpRequest}
              onSwitchToSignIn={() => {
                changeView("signin");
                clearMessages();
              }}
            />
          )}

          {view === "verify-signup" && (
            <VerifyOtpForm
              verificationCode={verificationCode}
              setVerificationCode={setVerificationCode}
              loading={loading}
              resendCooldown={resendCooldown}
              onVerify={handleVerifySignup}
              onResend={() => handleResendCode("signup")}
              onBackToSignUp={() => {
                changeView("signup");
                clearMessages();
              }}
            />
          )}

          {view === "forgot-password" && (
            <ForgotPasswordForm
              resetEmail={resetEmail}
              setResetEmail={setResetEmail}
              loading={loading}
              onSubmit={handleForgotPassword}
              onBackToSignIn={() => {
                changeView("signin");
                clearMessages();
              }}
            />
          )}

          {view === "reset-password" && (
            <ResetPasswordForm
              resetCode={resetCode}
              setResetCode={setResetCode}
              resetNewPassword={resetNewPassword}
              setResetNewPassword={setResetNewPassword}
              resetConfirmPassword={resetConfirmPassword}
              setResetConfirmPassword={setResetConfirmPassword}
              loading={loading}
              resendCooldown={resendCooldown}
              onSubmit={handleResetPassword}
              onResend={() => handleResendCode("password_reset")}
              onBackToSignIn={() => {
                changeView("signin");
                clearMessages();
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
