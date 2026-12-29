// Users Management & Ratings API module

import { apiClient } from "./client.js";
import { STORAGE_KEYS, readStorage, writeStorage } from "./storage.js";
import { initialUsers } from "../data/users.js";

export const usersApi = {
  getUsers: async () => {
    try {
      const res = await apiClient.get("/users");
      if (Array.isArray(res.data) && res.data.length > 0) return res.data;
    } catch (err) {
      console.warn("[API] getUsers fallback:", err.message);
    }
    const raw = readStorage(STORAGE_KEYS.USERS, null);
    if (raw && Array.isArray(raw) && raw.length > 0) {
      return Promise.resolve([...raw]);
    }
    const normalized = initialUsers.map((u) => ({
      ...u,
      role: u.handle === "Error-nasim" ? "admin" : (u.role || "member"),
      isBanned: Boolean(u.isBanned),
    }));
    writeStorage(STORAGE_KEYS.USERS, normalized);
    return Promise.resolve(normalized);
  },

  updateUser: async (userQuery, updates) => {
    try {
      const cleanHandle = String(userQuery).replace(/^@/, "");
      const res = await apiClient.put(`/users/${cleanHandle}`, updates);
      if (res.data) return res.data;
    } catch (err) {
      if (err.response?.data?.error) {
        throw new Error(err.response.data.error);
      }
      console.warn("[API] updateUser fallback:", err.message);
    }
    const users = readStorage(STORAGE_KEYS.USERS, initialUsers);
    const cleanQuery = String(userQuery).replace(/^@/, "").toLowerCase();
    const targetUser = users.find(
      (u) =>
        u.id === userQuery ||
        u.handle.toLowerCase() === cleanQuery ||
        u.name.toLowerCase() === cleanQuery
    );

    if (updates.handle) {
      const newHandle = String(updates.handle).replace(/^@/, "").trim();
      const isTaken = users.some(
        (u) =>
          u.handle.toLowerCase() === newHandle.toLowerCase() &&
          u.id !== targetUser?.id
      );
      if (isTaken) {
        throw new Error("Username is already taken");
      }
      updates.handle = newHandle;
      updates.username = newHandle;
    }

    if (updates.password) {
      const confirmPwd =
        updates.confirm_password || updates.confirmPassword || updates.password_again;
      if (confirmPwd && updates.password !== confirmPwd) {
        throw new Error("Passwords do not match");
      }
    }

    const updated = users.map((u) => {
      if (
        u.id === userQuery ||
        u.handle.toLowerCase() === cleanQuery ||
        u.name.toLowerCase() === cleanQuery
      ) {
        return { ...u, ...updates };
      }
      return u;
    });
    writeStorage(STORAGE_KEYS.USERS, updated);
    const targetId = targetUser?.id || userQuery;
    const finalNewHandle = (updates.handle || cleanQuery).toLowerCase();
    return Promise.resolve(
      updated.find(
        (u) =>
          u.id === targetId ||
          u.handle.toLowerCase() === finalNewHandle
      )
    );
  },

  deleteUser: async (userQuery) => {
    try {
      const cleanHandle = String(userQuery).replace(/^@/, "");
      const res = await apiClient.delete(`/users/${cleanHandle}`);
      if (res.data) return res.data;
    } catch (err) {
      console.warn("[API] deleteUser fallback:", err.message);
    }
    const cleanQuery = String(userQuery).replace(/^@/, "").toLowerCase();
    const users = readStorage(STORAGE_KEYS.USERS, initialUsers);
    const updated = users.filter(
      (u) =>
        u.id !== userQuery &&
        u.handle.toLowerCase() !== cleanQuery &&
        u.name.toLowerCase() !== cleanQuery
    );
    writeStorage(STORAGE_KEYS.USERS, updated);
    return Promise.resolve({ success: true, id: userQuery });
  },

  rateUser: async (userId, ratingData) => {
    try {
      const res = await apiClient.post(`/users/${userId}/rate`, ratingData);
      return res.data;
    } catch (err) {
      console.warn("[API] rateUser fallback:", err.message);
      return { success: true };
    }
  },
};
