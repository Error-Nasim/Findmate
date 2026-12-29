// Authentication & OAuth 2.0 API module

import { apiClient } from "./client.js";

export const authApi = {
  login: async (credentials) => {
    try {
      const res = await apiClient.post("/auth/login", credentials);
      if (res.data?.token) {
        localStorage.setItem("findmate_jwt_token", res.data.token);
      }
      return res.data;
    } catch (err) {
      const msg = err.response?.data?.error || err.message || "Login failed";
      throw new Error(msg);
    }
  },

  register: async (userData) => {
    try {
      const res = await apiClient.post("/auth/register", userData);
      if (res.data?.token) {
        localStorage.setItem("findmate_jwt_token", res.data.token);
      }
      return res.data;
    } catch (err) {
      const msg = err.response?.data?.error || err.message || "Registration failed";
      throw new Error(msg);
    }
  },

  requestSignupVerification: async (userData) => {
    try {
      const res = await apiClient.post("/auth/register-request", userData);
      return res.data;
    } catch (err) {
      const msg = err.response?.data?.error || err.message || "Failed to send verification code";
      throw new Error(msg);
    }
  },

  verifySignupCode: async (email, code) => {
    try {
      const res = await apiClient.post("/auth/verify-signup", { email, code });
      if (res.data?.token) {
        localStorage.setItem("findmate_jwt_token", res.data.token);
      }
      return res.data;
    } catch (err) {
      const msg = err.response?.data?.error || err.message || "Verification failed";
      throw new Error(msg);
    }
  },

  forgotPassword: async (email) => {
    try {
      const res = await apiClient.post("/auth/forgot-password", { email });
      return res.data;
    } catch (err) {
      const msg = err.response?.data?.error || err.message || "Failed to send reset code";
      throw new Error(msg);
    }
  },

  resetPassword: async ({ email, code, newPassword, confirmPassword }) => {
    try {
      const res = await apiClient.post("/auth/reset-password", {
        email,
        code,
        newPassword,
        confirmPassword,
      });
      return res.data;
    } catch (err) {
      const msg = err.response?.data?.error || err.message || "Failed to reset password";
      throw new Error(msg);
    }
  },

  resendVerificationCode: async (email, type = "signup") => {
    try {
      const res = await apiClient.post("/auth/resend-code", { email, type });
      return res.data;
    } catch (err) {
      const msg = err.response?.data?.error || err.message || "Failed to resend code";
      throw new Error(msg);
    }
  },

  getOAuthConfig: async () => {
    try {
      const res = await apiClient.get("/auth/oauth/config");
      return res.data;
    } catch (err) {
      console.warn("[API] getOAuthConfig failed, falling back to env:", err.message);
      return {
        google: {
          configured: Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID),
          clientId: import.meta.env.VITE_GOOGLE_CLIENT_ID || "",
        },
        discord: {
          configured: Boolean(import.meta.env.VITE_DISCORD_CLIENT_ID),
          clientId: import.meta.env.VITE_DISCORD_CLIENT_ID || "",
        },
        facebook: {
          configured: Boolean(import.meta.env.VITE_FACEBOOK_APP_ID),
          appId: import.meta.env.VITE_FACEBOOK_APP_ID || "",
          clientId: import.meta.env.VITE_FACEBOOK_APP_ID || "",
        },
        redirectUri:
          import.meta.env.VITE_OAUTH_REDIRECT_URI ||
          `${window.location.origin}/auth/callback`,
      };
    }
  },

  oauthExchange: async ({ provider, code, redirectUri }) => {
    try {
      const res = await apiClient.post("/auth/oauth/exchange", {
        provider,
        code,
        redirectUri,
      });
      if (res.data?.token) {
        localStorage.setItem("findmate_jwt_token", res.data.token);
      }
      return res.data;
    } catch (err) {
      const msg = err.response?.data?.error || err.message || "OAuth exchange failed";
      throw new Error(msg);
    }
  },
};
