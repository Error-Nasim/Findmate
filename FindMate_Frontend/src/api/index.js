// Centralized API Barrel for FindMate
// Composes modular domain APIs while preserving `api.*` and `apiClient` exports

import { apiClient } from "./client.js";
import { authApi } from "./authApi.js";
import { lobbiesApi } from "./lobbiesApi.js";
import { applicantsApi } from "./applicantsApi.js";
import { messagingApi } from "./messagingApi.js";
import { notificationsApi } from "./notificationsApi.js";
import { usersApi } from "./usersApi.js";
import { adminApi } from "./adminApi.js";

export {
  apiClient,
  authApi,
  lobbiesApi,
  applicantsApi,
  messagingApi,
  notificationsApi,
  usersApi,
  adminApi,
};

export const api = {
  ...authApi,
  ...lobbiesApi,
  ...applicantsApi,
  ...messagingApi,
  ...notificationsApi,
  ...usersApi,
  ...adminApi,
};

export default api;
