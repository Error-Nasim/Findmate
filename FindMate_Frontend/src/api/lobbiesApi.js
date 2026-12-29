// Lobbies CRUD & user-scoped lobby state sets API module

import { apiClient } from "./client.js";
import { STORAGE_KEYS, readStorage, writeStorage } from "./storage.js";
import { lobbies as initialLobbies } from "../data/lobbies.js";

export const lobbiesApi = {
  getLobbies: async () => {
    try {
      const res = await apiClient.get("/lobbies");
      if (Array.isArray(res.data)) {
        return res.data;
      }
    } catch (err) {
      console.warn("[API] getLobbies fallback to local storage:", err.message);
    }
    const data = readStorage(STORAGE_KEYS.LOBBIES, initialLobbies);
    return Promise.resolve([...data]);
  },

  createLobby: async (newLobby) => {
    try {
      const res = await apiClient.post("/lobbies", newLobby);
      if (res.data) {
        return res.data;
      }
    } catch (err) {
      console.warn("[API] createLobby fallback to local storage:", err.message);
    }
    const lobbies = readStorage(STORAGE_KEYS.LOBBIES, initialLobbies);
    const created = {
      id: String(Date.now()),
      matchScore: 98,
      time: "Just now",
      pending: 0,
      joined: 1,
      status: "Open",
      chatMessages: [
        {
          id: `m_${Date.now()}`,
          type: "system",
          text: `🔒 Lobby created. Waiting for teammates.`,
          time: "Just now",
        },
      ],
      ...newLobby,
    };
    const updated = [created, ...lobbies];
    writeStorage(STORAGE_KEYS.LOBBIES, updated);
    return Promise.resolve(created);
  },

  updateLobbyStatus: async (lobbyId, newStatus) => {
    try {
      const res = await apiClient.patch(`/lobbies/${lobbyId}/status`, { status: newStatus });
      return res.data || { success: true, lobbyId, status: newStatus };
    } catch (err) {
      console.warn("[API] updateLobbyStatus fallback:", err.message);
    }
    const lobbies = readStorage(STORAGE_KEYS.LOBBIES, initialLobbies);
    const updated = lobbies.map((l) =>
      l.id === lobbyId ? { ...l, status: newStatus } : l,
    );
    writeStorage(STORAGE_KEYS.LOBBIES, updated);
    return Promise.resolve({ success: true, lobbyId, status: newStatus });
  },

  updateLobby: async (lobbyId, updates) => {
    try {
      const res = await apiClient.patch(`/lobbies/${lobbyId}`, updates);
      if (res.data) return res.data;
    } catch (err) {
      console.warn("[API] updateLobby fallback:", err.message);
    }
    const lobbies = readStorage(STORAGE_KEYS.LOBBIES, initialLobbies);
    const updated = lobbies.map((l) =>
      String(l.id) === String(lobbyId) ? { ...l, ...updates } : l,
    );
    writeStorage(STORAGE_KEYS.LOBBIES, updated);
    return Promise.resolve({ id: lobbyId, ...updates });
  },

  deleteLobby: async (lobbyId) => {
    try {
      await apiClient.delete(`/lobbies/${lobbyId}`);
      return { success: true, lobbyId };
    } catch (err) {
      console.warn("[API] deleteLobby fallback:", err.message);
    }
    const lobbies = readStorage(STORAGE_KEYS.LOBBIES, initialLobbies);
    const updated = lobbies.filter((l) => l.id !== lobbyId);
    writeStorage(STORAGE_KEYS.LOBBIES, updated);
    return Promise.resolve({ success: true, lobbyId });
  },

  getPendingLobbyIds: async (handle = "default") => {
    const key = `findmate_pending_lobby_ids_${String(handle).replace(/^@/, "").toLowerCase()}`;
    const data = readStorage(key, []);
    return Promise.resolve(new Set(data));
  },

  savePendingLobbyIds: async (handleOrSet, maybeSet) => {
    const handle = typeof handleOrSet === "string" ? handleOrSet : "default";
    const set = maybeSet !== undefined ? maybeSet : handleOrSet;
    const key = `findmate_pending_lobby_ids_${String(handle).replace(/^@/, "").toLowerCase()}`;
    writeStorage(key, Array.from(set || []));
    return Promise.resolve(true);
  },

  getAcceptedLobbyIds: async (handle = "default") => {
    const key = `findmate_accepted_lobby_ids_${String(handle).replace(/^@/, "").toLowerCase()}`;
    const data = readStorage(key, []);
    return Promise.resolve(new Set(data));
  },

  saveAcceptedLobbyIds: async (handleOrSet, maybeSet) => {
    const handle = typeof handleOrSet === "string" ? handleOrSet : "default";
    const set = maybeSet !== undefined ? maybeSet : handleOrSet;
    const key = `findmate_accepted_lobby_ids_${String(handle).replace(/^@/, "").toLowerCase()}`;
    writeStorage(key, Array.from(set || []));
    return Promise.resolve(true);
  },

  getDismissedActivityIds: async (handle = "default") => {
    const key = `findmate_dismissed_activities_${String(handle).replace(/^@/, "").toLowerCase()}`;
    const data = readStorage(key, []);
    return Promise.resolve(new Set(data));
  },

  saveDismissedActivityIds: async (handle = "default", set) => {
    const key = `findmate_dismissed_activities_${String(handle).replace(/^@/, "").toLowerCase()}`;
    writeStorage(key, Array.from(set));
    return Promise.resolve(true);
  },
};
