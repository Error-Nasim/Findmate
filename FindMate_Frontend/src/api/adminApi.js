// Admin Moderation, Reports, Audit Logs, Announcements & Tags API module

import { apiClient } from "./client.js";
import { STORAGE_KEYS, initialTags, readStorage, writeStorage } from "./storage.js";

export const adminApi = {
  // ── Reports & Moderation ──
  getReports: async () => {
    try {
      const res = await apiClient.get("/reports");
      if (Array.isArray(res.data)) return res.data;
    } catch (err) {
      console.warn("[API] getReports fallback:", err.message);
    }
    const data = readStorage(STORAGE_KEYS.REPORTS, []);
    return Promise.resolve([...data]);
  },

  createReport: async (reportData) => {
    try {
      const res = await apiClient.post("/reports", reportData);
      if (res.data) return res.data;
    } catch (err) {
      console.warn("[API] createReport fallback:", err.message);
    }
    const reports = readStorage(STORAGE_KEYS.REPORTS, []);
    const newReport = {
      id: Date.now(),
      time: "Just now",
      status: "pending",
      ...reportData,
    };
    const updated = [newReport, ...reports];
    writeStorage(STORAGE_KEYS.REPORTS, updated);
    return Promise.resolve(newReport);
  },

  resolveReport: async (reportId, actionData = {}) => {
    try {
      const res = await apiClient.patch(`/reports/${reportId}`, actionData);
      return res.data || { success: true, reportId, ...actionData };
    } catch (err) {
      console.warn("[API] resolveReport fallback:", err.message);
    }
    const reports = readStorage(STORAGE_KEYS.REPORTS, []);
    const updated = reports.map((r) =>
      r.id === reportId
        ? {
            ...r,
            status: actionData.status || "resolved",
            actionTaken: actionData.actionTaken || "Resolved",
            adminNote: actionData.adminNote || "",
            resolvedBy: actionData.resolvedBy || "Admin",
            resolvedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          }
        : r,
    );
    writeStorage(STORAGE_KEYS.REPORTS, updated);
    return Promise.resolve({ success: true, reportId, ...actionData });
  },

  dismissReport: async (reportId, adminNote = "", resolvedBy = "Admin") => {
    return adminApi.resolveReport(reportId, {
      status: "dismissed",
      actionTaken: "Dismissed",
      adminNote,
      resolvedBy,
    });
  },

  // ── Admin Audit Logs ──
  getAuditLogs: async () => {
    try {
      const res = await apiClient.get("/admin/audit-logs");
      if (Array.isArray(res.data)) return res.data;
    } catch (err) {
      console.warn("[API] getAuditLogs fallback:", err.message);
    }
    const data = readStorage(STORAGE_KEYS.AUDIT_LOGS, []);
    return Promise.resolve([...data]);
  },

  addAuditLog: async (entry) => {
    try {
      const res = await apiClient.post("/admin/audit-logs", entry);
      if (res.data) return res.data;
    } catch (err) {
      console.warn("[API] addAuditLog fallback:", err.message);
    }
    const logs = readStorage(STORAGE_KEYS.AUDIT_LOGS, []);
    const newEntry = {
      id: `log_${Date.now()}`,
      timestamp: new Date().toLocaleString([], {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      ...entry,
    };
    const updated = [newEntry, ...logs];
    writeStorage(STORAGE_KEYS.AUDIT_LOGS, updated);
    return Promise.resolve(newEntry);
  },

  // ── Announcements & Broadcasts ──
  getAnnouncements: async () => {
    try {
      const res = await apiClient.get("/admin/announcements");
      if (Array.isArray(res.data)) return res.data;
    } catch (err) {
      console.warn("[API] getAnnouncements fallback:", err.message);
    }
    const data = readStorage(STORAGE_KEYS.ANNOUNCEMENTS, []);
    return Promise.resolve([...data]);
  },

  createAnnouncement: async (data) => {
    try {
      const res = await apiClient.post("/admin/announcements", data);
      if (res.data) return res.data;
    } catch (err) {
      console.warn("[API] createAnnouncement fallback:", err.message);
    }
    const current = readStorage(STORAGE_KEYS.ANNOUNCEMENTS, []);
    const newAnn = {
      id: `ann_${Date.now()}`,
      createdAt: "Just now",
      isActive: true,
      type: "info",
      icon: "📢",
      ...data,
    };
    const updated = [newAnn, ...current];
    writeStorage(STORAGE_KEYS.ANNOUNCEMENTS, updated);
    return Promise.resolve(newAnn);
  },

  deleteAnnouncement: async (id) => {
    try {
      await apiClient.delete(`/admin/announcements/${id}`);
      return { success: true, id };
    } catch (err) {
      console.warn("[API] deleteAnnouncement fallback:", err.message);
    }
    const current = readStorage(STORAGE_KEYS.ANNOUNCEMENTS, []);
    const updated = current.filter((a) => a.id !== id);
    writeStorage(STORAGE_KEYS.ANNOUNCEMENTS, updated);
    return Promise.resolve({ success: true, id });
  },

  // ── Platform Tags ──
  getTags: async () => {
    try {
      const res = await apiClient.get("/tags");
      if (Array.isArray(res.data)) return res.data.map((t) => t.name || t);
    } catch (err) {
      console.warn("[API] getTags fallback:", err.message);
    }
    const data = readStorage(STORAGE_KEYS.TAGS, initialTags);
    return Promise.resolve([...data]);
  },

  addTag: async (tag) => {
    try {
      const formatted = tag.startsWith("#") ? tag.trim() : `#${tag.trim()}`;
      await apiClient.post("/tags", { tag: formatted });
      return adminApi.getTags();
    } catch (err) {
      console.warn("[API] addTag fallback:", err.message);
    }
    const tags = readStorage(STORAGE_KEYS.TAGS, initialTags);
    const formatted = tag.startsWith("#") ? tag.trim() : `#${tag.trim()}`;
    if (!tags.includes(formatted)) {
      const updated = [...tags, formatted];
      writeStorage(STORAGE_KEYS.TAGS, updated);
      return Promise.resolve(updated);
    }
    return Promise.resolve(tags);
  },

  removeTag: async (tag) => {
    try {
      const formatted = tag.startsWith("#") ? tag.trim() : `#${tag.trim()}`;
      await apiClient.delete(`/tags/${encodeURIComponent(formatted)}`);
      return adminApi.getTags();
    } catch (err) {
      console.warn("[API] removeTag fallback:", err.message);
    }
    const tags = readStorage(STORAGE_KEYS.TAGS, initialTags);
    const updated = tags.filter((t) => t !== tag);
    writeStorage(STORAGE_KEYS.TAGS, updated);
    return Promise.resolve(updated);
  },
};
