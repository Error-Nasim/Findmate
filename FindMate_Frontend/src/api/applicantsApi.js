// Applicants & Lobby Applications API module

import { apiClient } from "./client.js";
import { STORAGE_KEYS, readStorage, writeStorage } from "./storage.js";
import { applicants as initialApplicants } from "../data/applicants.js";
import { notifications as initialNotifications } from "../data/notifications.js";

export const applicantsApi = {
  getApplicants: async (lobbyId) => {
    try {
      const url = lobbyId ? `/lobbies/${lobbyId}/applicants` : `/applicants`;
      const res = await apiClient.get(url);
      if (Array.isArray(res.data)) return res.data;
    } catch (err) {
      console.warn("[API] getApplicants fallback:", err.message);
    }
    const data = readStorage(STORAGE_KEYS.APPLICANTS, initialApplicants);
    return Promise.resolve([...data]);
  },

  addApplicant: async (applicantData) => {
    try {
      const payload = {
        name: applicantData.name || "Member",
        handle: applicantData.handle || "member",
        avatar: applicantData.avatar || "ME",
        tags: Array.isArray(applicantData.tags) ? applicantData.tags : [],
        message: applicantData.message || applicantData.pitchNote || "Hey, I would like to join!",
        pitchNote: applicantData.message || applicantData.pitchNote || "Hey, I would like to join!",
        userId: applicantData.userId || applicantData.id || "",
      };
      const res = await apiClient.post(`/lobbies/${applicantData.lobbyId}/apply`, payload);
      if (res.data) return res.data;
    } catch (err) {
      console.warn("[API] addApplicant fallback:", err.message);
    }
    const applicants = readStorage(STORAGE_KEYS.APPLICANTS, initialApplicants);
    const newApplicant = {
      id: `app_${Date.now()}`,
      status: "pending",
      reliability: 100,
      teamUps: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...applicantData,
    };
    const cleanAppHandle = String(applicantData.handle || "").replace(/^@/, "").toLowerCase();
    const cleanAppUserId = String(applicantData.userId || applicantData.id || "");
    const updated = [
      newApplicant,
      ...applicants.filter(
        (a) =>
          !(
            String(a.lobbyId) === String(applicantData.lobbyId) &&
            ((cleanAppHandle && String(a.handle || "").replace(/^@/, "").toLowerCase() === cleanAppHandle) ||
              (cleanAppUserId && String(a.userId || a.id || "") === cleanAppUserId))
          ),
      ),
    ];
    writeStorage(STORAGE_KEYS.APPLICANTS, updated);

    const hostHandle = applicantData.hostHandle;
    if (hostHandle) {
      const notifs = readStorage(STORAGE_KEYS.NOTIFS, initialNotifications);
      const notif = {
        id: `notif_${Date.now()}`,
        recipient: hostHandle,
        recipientId: hostHandle,
        icon: "✋",
        title: "New Lobby Application",
        text: `${applicantData.name || applicantData.handle} applied to your lobby`,
        unread: true,
        type: "apply",
        applicantId: newApplicant.id,
        lobbyId: applicantData.lobbyId,
        time: "Just now",
        createdAt: new Date().toISOString(),
      };
      writeStorage(STORAGE_KEYS.NOTIFS, [notif, ...notifs]);
    }

    return Promise.resolve(newApplicant);
  },

  updateApplicantStatus: async (applicantId, status) => {
    try {
      const res = await apiClient.put(`/applicants/${applicantId}/status`, { status });
      const serverData = res.data;
      const applicants = readStorage(STORAGE_KEYS.APPLICANTS, initialApplicants);
      const updatedApplicants = applicants.map((a) =>
        a.id === applicantId ? { ...a, status } : a,
      );
      writeStorage(STORAGE_KEYS.APPLICANTS, updatedApplicants);
      return serverData || { success: true, applicantId, status };
    } catch (err) {
      console.warn("[API] updateApplicantStatus error:", err.message);
      const applicants = readStorage(STORAGE_KEYS.APPLICANTS, initialApplicants);
      const updatedApplicants = applicants.map((a) =>
        a.id === applicantId ? { ...a, status } : a,
      );
      writeStorage(STORAGE_KEYS.APPLICANTS, updatedApplicants);
      return { success: true, applicantId, status, fallback: true };
    }
  },

  removeApplicant: async (applicantId) => {
    try {
      const res = await apiClient.delete(`/applicants/${applicantId}`);
      const serverData = res.data;
      const applicants = readStorage(STORAGE_KEYS.APPLICANTS, initialApplicants);
      const updatedApplicants = applicants.map((a) =>
        a.id === applicantId ? { ...a, status: "removed" } : a,
      );
      writeStorage(STORAGE_KEYS.APPLICANTS, updatedApplicants);
      return serverData || { success: true, applicantId, status: "removed" };
    } catch (err) {
      console.warn("[API] removeApplicant error:", err.message);
      const applicants = readStorage(STORAGE_KEYS.APPLICANTS, initialApplicants);
      const updatedApplicants = applicants.map((a) =>
        a.id === applicantId ? { ...a, status: "removed" } : a,
      );
      writeStorage(STORAGE_KEYS.APPLICANTS, updatedApplicants);
      return { success: true, applicantId, status: "removed", fallback: true };
    }
  },

  cancelApplication: async (lobbyId, applicantId, userIdentifier) => {
    try {
      const res = await apiClient.delete(`/lobbies/${lobbyId}/apply`, {
        data: { applicantId, handle: userIdentifier, userId: userIdentifier },
      });
      const serverData = res.data;
      const applicants = readStorage(STORAGE_KEYS.APPLICANTS, initialApplicants);
      const updatedApplicants = applicants.map((a) =>
        (a.id === applicantId || (String(a.lobbyId) === String(lobbyId) && a.status === "pending"))
          ? { ...a, status: "cancelled" }
          : a,
      );
      writeStorage(STORAGE_KEYS.APPLICANTS, updatedApplicants);
      return serverData || { success: true, lobbyId, status: "cancelled" };
    } catch (err) {
      console.warn("[API] cancelApplication error, fallback to local:", err.message);
      const applicants = readStorage(STORAGE_KEYS.APPLICANTS, initialApplicants);
      const updatedApplicants = applicants.map((a) =>
        (a.id === applicantId || (String(a.lobbyId) === String(lobbyId) && a.status === "pending"))
          ? { ...a, status: "cancelled" }
          : a,
      );
      writeStorage(STORAGE_KEYS.APPLICANTS, updatedApplicants);
      return { success: true, lobbyId, status: "cancelled", fallback: true };
    }
  },
};
