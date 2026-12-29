import { useState, useEffect, useMemo } from "react";
import { api } from "../api/index.js";
import { notifications as initialNotifications } from "../data/notifications.js";

export function useNotifications({ currentUser, showToast }) {
  const [notifsList, setNotifsList] = useState(initialNotifications);

  // Synchronize notifications strictly for the active user (excluding DM messages)
  useEffect(() => {
    if (currentUser?.handle) {
      api.getNotifications(currentUser.handle).then((data) => {
        const clean = (Array.isArray(data) ? data : []).filter(
          (n) => n.type !== "dm" && !n.text?.toLowerCase().includes("new message")
        );
        setNotifsList(clean);
      });
    } else {
      setNotifsList([]);
    }
  }, [currentUser?.handle]);

  // Filter notifications specifically for current user + deduplicate identical events
  const userNotifsList = useMemo(() => {
    if (!currentUser) return [];
    const myHandle = (currentUser.handle || "").replace(/^@/, "").toLowerCase();
    const myName = (currentUser.name || "").toLowerCase();

    const matching = notifsList.filter((n) => {
      const notifType = (n.type || "").toLowerCase();
      const notifText = (n.text || "").toLowerCase();
      const notifTitle = (n.title || "").toLowerCase();
      if (
        notifType === "dm" ||
        notifType === "message" ||
        notifType === "chat" ||
        notifText.includes("new message") ||
        notifText.includes("sent a message") ||
        notifTitle.includes("message")
      ) {
        return false;
      }

      if (!n.recipient && !n.recipientId) return false;
      const rec = String(n.recipient || n.recipientId).replace(/^@/, "").toLowerCase();
      return rec === myHandle || rec === myName;
    });

    const seenIds = new Set();
    const seenFingerprints = new Set();
    const unique = [];

    for (const n of matching) {
      if (!n) continue;
      const notifId = String(n.id || "");
      if (notifId && seenIds.has(notifId)) continue;
      if (notifId) seenIds.add(notifId);

      const type = (n.type || "").toLowerCase().replace("lobby_", "").replace("kick", "remove");
      const normalizedWords = (n.text || "")
        .toLowerCase()
        .replace(/[^\w\s]/g, " ")
        .split(/\s+/)
        .filter(
          (w) =>
            w.length >= 3 &&
            !["applied", "lobby", "your", "squad", "were", "been", "host", "from", "into", "the"].includes(w)
        )
        .sort()
        .join("_");

      const rawTime = n.createdAt || n.created_at || n.time;
      let timeKey = "";
      if (rawTime && !isNaN(new Date(rawTime).getTime())) {
        timeKey = Math.floor(new Date(rawTime).getTime() / (2 * 60 * 1000));
      }

      const fingerprint = `${type}_${normalizedWords}${timeKey ? `_${timeKey}` : ""}`;
      if (!seenFingerprints.has(fingerprint)) {
        seenFingerprints.add(fingerprint);
        unique.push(n);
      }
    }

    return unique;
  }, [notifsList, currentUser]);

  const unreadNotifCount = useMemo(
    () => userNotifsList.filter((n) => Boolean(n.unread)).length,
    [userNotifsList]
  );

  const markNotifRead = (notifId) => {
    api.markNotificationRead(notifId);
    setNotifsList((prev) =>
      prev.map((n) => (n.id === notifId ? { ...n, unread: false } : n))
    );
  };

  const markAllNotifsRead = () => {
    api.markAllNotificationsRead(currentUser?.handle);
    setNotifsList((prev) => prev.map((n) => ({ ...n, unread: false })));
    showToast("All notifications marked as read");
  };

  const deleteNotif = (notifId) => {
    setNotifsList((prev) => prev.filter((n) => String(n.id) !== String(notifId)));
    api.deleteNotification(notifId);
    showToast("Notification deleted.");
  };

  const clearAllNotifs = () => {
    setNotifsList([]);
    api.clearAllNotifications(currentUser?.handle);
    showToast("All notifications cleared.");
  };

  return {
    notifsList,
    setNotifsList,
    userNotifsList,
    unreadNotifCount,
    markNotifRead,
    markAllNotifsRead,
    deleteNotif,
    clearAllNotifs,
  };
}
