// Lobby Group Chat & Direct Messages API module

import { apiClient } from "./client.js";
import { STORAGE_KEYS, readStorage, writeStorage } from "./storage.js";
import { lobbies as initialLobbies } from "../data/lobbies.js";
import { dmThreads as initialDMThreads } from "../data/dmThreads.js";

export const messagingApi = {
  getChatMessages: async (lobbyId) => {
    try {
      const res = await apiClient.get(`/lobbies/${lobbyId}/messages`);
      if (Array.isArray(res.data)) {
        return res.data.map((m) => ({
          ...m,
          time:
            m.time ||
            (m.sentAt
              ? new Date(m.sentAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
              : "Just now"),
        }));
      }
    } catch (err) {
      console.warn("[API] getChatMessages fallback:", err.message);
    }
    const lobbies = readStorage(STORAGE_KEYS.LOBBIES, initialLobbies);
    const lobby = lobbies.find((l) => String(l.id) === String(lobbyId));
    return Promise.resolve(lobby?.chatMessages || []);
  },

  sendLobbyMessage: async (lobbyId, text, sender = "You", avatar = "ME") => {
    try {
      const res = await apiClient.post(`/lobbies/${lobbyId}/messages`, {
        text,
        sender,
        avatar,
        type: "user",
      });
      if (res.data) {
        const msg = res.data;
        if (!msg.time) {
          msg.time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        }
        return msg;
      }
    } catch (err) {
      console.warn("[API] sendLobbyMessage fallback:", err.message);
    }
    const lobbies = readStorage(STORAGE_KEYS.LOBBIES, initialLobbies);
    const newMsg = {
      id: `msg_${Date.now()}`,
      sender,
      avatar,
      text,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    const updated = lobbies.map((l) =>
      String(l.id) === String(lobbyId)
        ? { ...l, chatMessages: [...(l.chatMessages || []), newMsg] }
        : l,
    );
    writeStorage(STORAGE_KEYS.LOBBIES, updated);
    return Promise.resolve(newMsg);
  },

  deleteLobbyChat: async (lobbyId) => {
    try {
      await apiClient.delete(`/lobbies/${lobbyId}/messages`);
    } catch (err) {
      console.warn("[API] deleteLobbyChat fallback:", err.message);
    }
    const lobbies = readStorage(STORAGE_KEYS.LOBBIES, initialLobbies);
    const updated = lobbies.map((l) =>
      String(l.id) === String(lobbyId) ? { ...l, chatMessages: [] } : l,
    );
    writeStorage(STORAGE_KEYS.LOBBIES, updated);
    return Promise.resolve({ success: true, lobbyId });
  },

  getDMThreads: async () => {
    try {
      const res = await apiClient.get("/dm/threads");
      if (Array.isArray(res.data)) return res.data;
    } catch (err) {
      console.warn("[API] getDMThreads fallback:", err.message);
    }
    const data = readStorage(STORAGE_KEYS.DMS, initialDMThreads);
    return Promise.resolve([...data]);
  },

  getDMMessages: async (threadId) => {
    try {
      const res = await apiClient.get(`/dm/${threadId}/messages`);
      if (Array.isArray(res.data)) {
        return res.data.map((m) => ({
          ...m,
          time:
            m.time ||
            (m.sentAt
              ? new Date(m.sentAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
              : "Just now"),
        }));
      }
    } catch (err) {
      console.warn("[API] getDMMessages fallback:", err.message);
    }
    const threads = readStorage(STORAGE_KEYS.DMS, initialDMThreads);
    const thread = threads.find((t) => t.id === threadId);
    return Promise.resolve(thread?.messages || []);
  },

  sendDMMessage: async (threadId, text, sender = "You", avatar = "ME") => {
    try {
      const res = await apiClient.post(`/dm/${threadId}/messages`, {
        text,
        sender,
        avatar,
      });
      if (res.data) {
        const msg = res.data;
        if (!msg.time) {
          msg.time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        }
        return msg;
      }
    } catch (err) {
      console.warn("[API] sendDMMessage fallback:", err.message);
    }
    const threads = readStorage(STORAGE_KEYS.DMS, initialDMThreads);
    const newMsg = {
      id: `dm_${Date.now()}`,
      sender,
      avatar,
      text,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    const updated = threads.map((t) =>
      t.id === threadId
        ? {
            ...t,
            lastMessage: text,
            lastTime: "Just now",
            messages: [...(t.messages || []), newMsg],
          }
        : t,
    );
    writeStorage(STORAGE_KEYS.DMS, updated);
    return Promise.resolve(newMsg);
  },

  createDMThread: async (threadData) => {
    try {
      const res = await apiClient.post("/dm/threads", threadData);
      if (res.data) return res.data;
    } catch (err) {
      console.warn("[API] createDMThread fallback:", err.message);
    }
    const threads = readStorage(STORAGE_KEYS.DMS, initialDMThreads);
    const existing = threads.find((t) => t.id === threadData.id);
    if (existing) return Promise.resolve(existing);

    const updated = [threadData, ...threads];
    writeStorage(STORAGE_KEYS.DMS, updated);
    return Promise.resolve(threadData);
  },

  markDMThreadRead: async (threadId) => {
    try {
      await apiClient.patch(`/dm/${threadId}/read`);
      return { success: true };
    } catch (err) {
      console.warn("[API] markDMThreadRead fallback:", err.message);
    }
    return Promise.resolve({ success: true });
  },

  getDeletedGroupChatIds: async (handle = "default") => {
    const key = `findmate_deleted_group_chats_${String(handle).replace(/^@/, "").toLowerCase()}`;
    const data = readStorage(key, []);
    return Promise.resolve(new Set(data));
  },

  saveDeletedGroupChatIds: async (handle = "default", set) => {
    const key = `findmate_deleted_group_chats_${String(handle).replace(/^@/, "").toLowerCase()}`;
    writeStorage(key, Array.from(set));
    return Promise.resolve(true);
  },

  getDeletedDMThreadIds: async (handle = "default") => {
    const key = `findmate_deleted_dm_threads_${String(handle).replace(/^@/, "").toLowerCase()}`;
    const data = readStorage(key, []);
    return Promise.resolve(new Set(data));
  },

  saveDeletedDMThreadIds: async (handle = "default", set) => {
    const key = `findmate_deleted_dm_threads_${String(handle).replace(/^@/, "").toLowerCase()}`;
    writeStorage(key, Array.from(set));
    return Promise.resolve(true);
  },
};
