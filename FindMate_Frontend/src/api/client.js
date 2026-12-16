// Axios HTTP client configured for Go REST server with JWT interceptor

import axios from "axios";

const rawBaseURL = import.meta.env.VITE_API_URL || "http://localhost:8080/api";
const normalizedBaseURL = rawBaseURL.replace(/\/+$/, "").endsWith("/api")
  ? rawBaseURL.replace(/\/+$/, "")
  : `${rawBaseURL.replace(/\/+$/, "")}/api`;

export const apiClient = axios.create({
  baseURL: normalizedBaseURL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach JWT token automatically to every request if present
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("findmate_jwt_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);
