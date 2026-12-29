// Notifications API module

import { apiClient } from "./client.js";
import { STORAGE_KEYS, readStorage, writeStorage } from "./storage.js";
import { notifications as initialNotifications } from "../data/notifications.js";

export const notificationsApi = {
  getNotifications: async (recipientId = "") => {
    try {
      const url = recipientId
        ? `/notifications?recipientId=${encodeURIComponent(recipientId)}`
        : "/notifications";
      const res = await apiClient.get(url);
      if (Array.isArray(res.data)) return res.data;
    } catch (err) {
      console.warn("[API] getNotifications fallback:", err.message);
    }
    const data = readStorage(STORAGE_KEYS.NOTIFS, initialNotifications);
    if (recipientId) {
      const clean = String(recipientId).replace(/^@/, "").toLowerCase();
      return Promise.resolve(
        data.filter((n) => {
          const rec = String(n.recipientId || n.recipient || "").replace(/^@/, "").toLowerCase();
          return rec === clean;
        })
      );
    }
    return Promise.resolve([...data]);
  },

  addNotification: async (notif) => {
    const cleanRecipient = String(notif.recipientId || notif.recipient || "").replace(/^@/, "");
    const payload = {
      ...notif,
      recipientId: cleanRecipient,
      recipient: cleanRecipient,
    };
    try {
      const res = await apiClient.post("/notifications", payload);
      if (res.data) return res.data;
    } catch (err) {
      console.warn("[API] addNotification fallback:", err.message);
    }
    const notifs = readStorage(STORAGE_KEYS.NOTIFS, initialNotifications);
    const newNotif = {
      id: notif.id || `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      unread: true,
      time: notif.time || "Just now",
      createdAt: notif.createdAt || new Date().toISOString(),
      ...payload,
    };
    const updated = [newNotif, ...notifs];
    writeStorage(STORAGE_KEYS.NOTIFS, updated);
    return Promise.resolve(newNotif);
  },

  markNotificationRead: async (notifId) => {
    try {
      await apiClient.patch(`/notifications/${notifId}/read`);
      return { success: true };
    } catch (err) {
      console.warn("[API] markNotificationRead fallback:", err.message);
    }
    const notifs = readStorage(STORAGE_KEYS.NOTIFS, initialNotifications);
    const updated = notifs.map((n) =>
      n.id === notifId ? { ...n, unread: false } : n,
    );
    writeStorage(STORAGE_KEYS.NOTIFS, updated);
    return Promise.resolve({ success: true });
  },

  markAllNotificationsRead: async (recipientId = "") => {
    try {
      const url = recipientId
        ? `/notifications/read-all?recipientId=${encodeURIComponent(recipientId)}`
        : "/notifications/read-all";
      await apiClient.patch(url);
      return { success: true };
    } catch (err) {
      console.warn("[API] markAllNotificationsRead fallback:", err.message);
    }
    const notifs = readStorage(STORAGE_KEYS.NOTIFS, initialNotifications);
    const updated = notifs.map((n) => ({ ...n, unread: false }));
    writeStorage(STORAGE_KEYS.NOTIFS, updated);
    return Promise.resolve({ success: true });
  },

  deleteNotification: async (notifId) => {
    try {
      const res = await apiClient.delete(`/notifications/${notifId}`);
      if (res.data) return res.data;
    } catch (err) {
      console.warn("[API] deleteNotification fallback:", err.message);
    }
    const notifs = readStorage(STORAGE_KEYS.NOTIFS, initialNotifications);
    const updated = notifs.filter((n) => String(n.id) !== String(notifId));
    writeStorage(STORAGE_KEYS.NOTIFS, updated);
    return Promise.resolve({ success: true, id: notifId });
  },

  clearAllNotifications: async (recipientId = "") => {
    try {
      const res = await apiClient.delete(
        `/notifications${recipientId ? `?recipientId=${encodeURIComponent(recipientId)}` : ""}`
      );
      if (res.data) return res.data;
    } catch (err) {
      console.warn("[API] clearAllNotifications fallback:", err.message);
    }
    writeStorage(STORAGE_KEYS.NOTIFS, []);
    return Promise.resolve({ success: true });
  },
};
