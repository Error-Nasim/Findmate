import { useState, useEffect, useCallback } from "react";
import { api } from "../api/index.js";

export function useUsersAndAdmin({
  currentUser,
  updateUser,
  showToast,
  usersList,
  setUsersList,
  lobbiesList,
  setLobbiesList,
  setNotifsList,
  setReportTarget,
  setShowReportModal,
}) {
  const [reportsList, setReportsList] = useState([]);
  const [platformTags, setPlatformTags] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [dismissedAnnouncements, setDismissedAnnouncements] = useState(new Set());

  useEffect(() => {
    api.getReports().then((data) => setReportsList(Array.isArray(data) ? data : []));
    api.getTags().then((data) => setPlatformTags(Array.isArray(data) ? data : []));
    api.getUsers().then((data) => setUsersList(Array.isArray(data) ? data : []));
    api.getAuditLogs().then((data) => setAuditLogs(Array.isArray(data) ? data : []));
    api.getAnnouncements().then((data) => setAnnouncements(Array.isArray(data) ? data : []));
  }, []);

  const handleRateUser = useCallback(
    (targetHandle, newReview) => {
      if (currentUser?.isBanned) {
        showToast("Your account is suspended. You cannot submit ratings.", "error");
        return;
      }
      setUsersList((prev) =>
        prev.map((u) => {
          if (
            u.handle.toLowerCase() === targetHandle.toLowerCase() ||
            u.name.toLowerCase() === targetHandle.toLowerCase()
          ) {
            return {
              ...u,
              ratings: [newReview, ...(u.ratings || [])],
            };
          }
          return u;
        })
      );

      if (api.rateUser) {
        api
          .rateUser(targetHandle, {
            score: newReview.score,
            comment: newReview.comment,
            rater: newReview.rater || currentUser?.name,
            raterId: currentUser?.id,
            raterName: newReview.rater || currentUser?.name,
            raterHandle: newReview.raterHandle || currentUser?.handle,
            raterAvatar: newReview.raterAvatar || currentUser?.avatar,
          })
          .catch((err) => console.warn("Failed to persist user rating:", err));
      }

      const cleanTarget = targetHandle.replace(/^@/, "");
      const raterName =
        currentUser?.name ||
        (currentUser?.handle ? `@${currentUser.handle.replace(/^@/, "")}` : "A teammate");
      const ratingNotif = {
        id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        recipient: cleanTarget,
        recipientId: cleanTarget,
        icon: "⭐",
        title: "New Teammate Review",
        text: `⭐ ${raterName} gave you a ${newReview.score}★ rating${newReview.comment ? `: "${newReview.comment}"` : "!"}`,
        unread: true,
        type: "rating",
        time: "Just now",
        createdAt: new Date().toISOString(),
      };
      setNotifsList((prev) => [ratingNotif, ...prev]);
      api.addNotification(ratingNotif);

      showToast(`⭐ Rating recorded for @${targetHandle}!`);
    },
    [currentUser, showToast, setNotifsList]
  );

  const handleUpdateProfile = async (updates) => {
    if (currentUser?.handle) {
      const oldHandle = currentUser.handle;
      const res = await api.updateUser(oldHandle, updates);
      updateUser(updates);
      setUsersList((prev) =>
        prev.map((u) =>
          u.handle.toLowerCase() === oldHandle.toLowerCase() ? { ...u, ...updates } : u
        )
      );
      if (updates.handle && updates.handle.toLowerCase() !== oldHandle.toLowerCase()) {
        const newHandle = updates.handle;
        setLobbiesList((prev) =>
          prev.map((l) =>
            l.handle?.toLowerCase() === oldHandle.toLowerCase()
              ? { ...l, handle: newHandle, host: updates.name || l.host }
              : l
          )
        );
      }
      return res;
    }
  };

  const handleOpenReport = (target) => {
    setReportTarget(target);
    setShowReportModal(true);
  };

  const handleSubmitReport = (reportData) => {
    const newRep = {
      id: Date.now(),
      type: reportData.targetType,
      targetId: reportData.targetId,
      name: reportData.targetName,
      reporter: currentUser?.name || "Anonymous",
      reason: reportData.reason,
      details: reportData.details,
      time: "Just now",
    };
    setReportsList((prev) => [newRep, ...prev]);
    api.createReport(newRep);
    setShowReportModal(false);
    setReportTarget(null);
    showToast("Report submitted to Admin Moderation queue — thank you!");
  };

  const handleResolveReport = (reportId, actionData = {}) => {
    api.resolveReport(reportId, actionData);
    setReportsList((prev) =>
      prev.map((r) =>
        r.id === reportId
          ? {
              ...r,
              status: actionData.status || "resolved",
              actionTaken: actionData.actionTaken || "Resolved",
              adminNote: actionData.adminNote || "",
              resolvedBy: currentUser?.name || "Admin",
              resolvedAt: "Just now",
            }
          : r
      )
    );
    const log = {
      admin: currentUser ? `${currentUser.name} (@${currentUser.handle})` : "Administrator",
      action: actionData.status === "dismissed" ? "DISMISS_REPORT" : "RESOLVE_REPORT",
      target: `Report #${reportId}`,
      details: actionData.actionTaken || actionData.adminNote || "Actioned",
    };
    api.addAuditLog(log).then((newEntry) => setAuditLogs((prev) => [newEntry, ...prev]));
    showToast(
      `Report #${reportId} ${actionData.status === "dismissed" ? "dismissed" : "resolved"}.`
    );
  };

  const handleDismissReport = (id) => {
    handleResolveReport(id, {
      status: "dismissed",
      actionTaken: "Dismissed without penalty",
      adminNote: "Report reviewed and dismissed.",
    });
  };

  const handleAdminDeleteLobby = (
    lobbyIdOrTarget,
    name,
    reason = "Deleted by administrator"
  ) => {
    setLobbiesList((prev) =>
      prev.filter(
        (l) =>
          l.id !== lobbyIdOrTarget &&
          l.title !== name &&
          l.title !== lobbyIdOrTarget
      )
    );
    api.deleteLobby(lobbyIdOrTarget);
    const log = {
      admin: currentUser ? `${currentUser.name} (@${currentUser.handle})` : "Administrator",
      action: "DELETE_LOBBY",
      target: name || `Lobby #${lobbyIdOrTarget}`,
      details: reason,
    };
    api.addAuditLog(log).then((newEntry) => setAuditLogs((prev) => [newEntry, ...prev]));

    const lobby = lobbiesList.find((l) => l.id === lobbyIdOrTarget || l.title === name);
    const hostHandle = (lobby?.handle || "").replace(/^@/, "");
    if (
      hostHandle &&
      hostHandle.toLowerCase() !==
        (currentUser?.handle || "").replace(/^@/, "").toLowerCase()
    ) {
      const delNotif = {
        id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        recipient: hostHandle,
        recipientId: hostHandle,
        icon: "⚠️",
        title: "Lobby Removed",
        text: `Your lobby "${name || lobby?.title || "Lobby"}" was removed by an administrator: ${reason}`,
        unread: true,
        type: "lobby_deleted",
        time: "Just now",
        createdAt: new Date().toISOString(),
      };
      setNotifsList((prev) => [delNotif, ...prev]);
      api.addNotification(delNotif);
    }

    showToast(`Lobby "${name || lobbyIdOrTarget}" deleted and removed from feed.`);
  };

  const handleAdminForceCompleteLobby = (lobbyId) => {
    api.updateLobbyStatus(lobbyId, "Completed");
    setLobbiesList((prev) =>
      prev.map((l) => (l.id === lobbyId ? { ...l, status: "Completed" } : l))
    );
    const log = {
      admin: currentUser ? `${currentUser.name} (@${currentUser.handle})` : "Administrator",
      action: "FORCE_COMPLETE",
      target: `Lobby #${lobbyId}`,
      details: "Admin marked session as Completed",
    };
    api.addAuditLog(log).then((newEntry) => setAuditLogs((prev) => [newEntry, ...prev]));
    showToast(`Lobby #${lobbyId} force-completed.`);
  };

  const handleAdminTogglePinLobby = (lobbyId) => {
    const target = lobbiesList.find((l) => l.id === lobbyId);
    if (!target) return;
    const nextPinned = !target.isPinned;
    setLobbiesList((prev) =>
      prev.map((l) => (l.id === lobbyId ? { ...l, isPinned: nextPinned } : l))
    );
    api.updateLobby(lobbyId, { isPinned: nextPinned });
    const log = {
      admin: currentUser ? `${currentUser.name} (@${currentUser.handle})` : "Administrator",
      action: nextPinned ? "PIN_LOBBY" : "UNPIN_LOBBY",
      target: target.title,
      details: nextPinned
        ? "Pinned to top of live feed"
        : "Unpinned from top of live feed",
    };
    api.addAuditLog(log).then((newEntry) => setAuditLogs((prev) => [newEntry, ...prev]));
    showToast(
      nextPinned ? `Pinned "${target.title}" to top of feed` : `Unpinned "${target.title}"`
    );
  };

  const handleAdminBanUser = (
    userHandle,
    name,
    reason = "Violating platform guidelines"
  ) => {
    const cleanHandle = String(userHandle).replace(/^@/, "").toLowerCase();
    setUsersList((prev) =>
      prev.map((u) =>
        u.handle.toLowerCase() === cleanHandle || u.name === name || u.id === userHandle
          ? { ...u, isBanned: true }
          : u
      )
    );
    api.updateUser(userHandle, { isBanned: true });
    setLobbiesList((prev) =>
      prev.filter((l) => l.handle.toLowerCase() !== cleanHandle && l.host !== name)
    );
    const log = {
      admin: currentUser ? `${currentUser.name} (@${currentUser.handle})` : "Administrator",
      action: "BAN_USER",
      target: `@${cleanHandle}`,
      details: reason,
    };
    api.addAuditLog(log).then((newEntry) => setAuditLogs((prev) => [newEntry, ...prev]));

    const banNotif = {
      id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      recipient: cleanHandle,
      recipientId: cleanHandle,
      icon: "🚫",
      title: "Account Suspended",
      text: `Your account was placed in read-only mode by an administrator: ${reason}`,
      unread: true,
      type: "account_banned",
      time: "Just now",
      createdAt: new Date().toISOString(),
    };
    setNotifsList((prev) => [banNotif, ...prev]);
    api.addNotification(banNotif);

    showToast(`User @${cleanHandle} banned from FindMate.`);
  };

  const handleAdminUnbanUser = (userHandle, name) => {
    const cleanHandle = String(userHandle).replace(/^@/, "").toLowerCase();
    setUsersList((prev) =>
      prev.map((u) =>
        u.handle.toLowerCase() === cleanHandle || u.name === name || u.id === userHandle
          ? { ...u, isBanned: false }
          : u
      )
    );
    api.updateUser(userHandle, { isBanned: false });
    const log = {
      admin: currentUser ? `${currentUser.name} (@${currentUser.handle})` : "Administrator",
      action: "UNBAN_USER",
      target: `@${cleanHandle}`,
      details: "Account reinstated by admin",
    };
    api.addAuditLog(log).then((newEntry) => setAuditLogs((prev) => [newEntry, ...prev]));

    const unbanNotif = {
      id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      recipient: cleanHandle,
      recipientId: cleanHandle,
      icon: "✅",
      title: "Account Reinstated",
      text: "Your account suspension has been lifted. Full access is restored.",
      unread: true,
      type: "account_reinstated",
      time: "Just now",
      createdAt: new Date().toISOString(),
    };
    setNotifsList((prev) => [unbanNotif, ...prev]);
    api.addNotification(unbanNotif);

    showToast(`User @${cleanHandle} unbanned.`);
  };

  const handleAdminUpdateUserRole = (userId, newRole) => {
    const targetUser = usersList.find((u) => u.id === userId || u.handle === userId);
    const targetHandle = (targetUser?.handle || String(userId)).replace(/^@/, "");

    setUsersList((prev) =>
      prev.map((u) => (u.id === userId || u.handle === userId ? { ...u, role: newRole } : u))
    );
    api.updateUser(userId, { role: newRole });

    const roleName =
      newRole === "superadmin" ? "Super Admin" : newRole === "admin" ? "Admin" : "Member";
    const roleIcon =
      newRole === "superadmin" ? "👑" : newRole === "admin" ? "🛡️" : "ℹ️";

    if (targetHandle) {
      const notif = {
        id: `notif_${Date.now()}`,
        recipient: targetHandle,
        recipientId: targetHandle,
        icon: roleIcon,
        title: "Account Role Updated",
        text:
          newRole === "member"
            ? "Your account role has been updated to Member."
            : `Congratulations! You have been promoted to ${roleName} by ${currentUser?.name || "Nasim"}!`,
        unread: true,
        type: "role_update",
        time: "Just now",
        createdAt: new Date().toISOString(),
      };
      setNotifsList((prev) => [notif, ...prev]);
      api.addNotification(notif);
    }

    const log = {
      admin: currentUser ? `${currentUser.name} (@${currentUser.handle})` : "Administrator",
      action: "UPDATE_ROLE",
      target: `@${targetHandle}`,
      details: `Role updated to ${newRole.toUpperCase()}`,
    };
    api.addAuditLog(log).then((newEntry) => setAuditLogs((prev) => [newEntry, ...prev]));
    showToast(`User role updated to ${roleName}`);
  };

  const handleAdminDeleteUser = async (userId) => {
    const targetUser = usersList.find((u) => u.id === userId || u.handle === userId);
    const targetHandle = (targetUser?.handle || String(userId))
      .replace(/^@/, "")
      .toLowerCase();

    if (
      targetHandle === "error-nasim" ||
      targetUser?.id === "u1" ||
      targetUser?.email === "nasim@findmate.local"
    ) {
      showToast("Superadmin (Nasim) is permanent and cannot be deleted.", "error");
      return;
    }

    try {
      await api.deleteUser(userId);
      setUsersList((prev) => prev.filter((u) => u.id !== userId && u.handle !== userId));
      const log = {
        admin: currentUser ? `${currentUser.name} (@${currentUser.handle})` : "Administrator",
        action: "DELETE_USER",
        target: `@${targetHandle}`,
        details: "User permanently deleted from system",
      };
      api.addAuditLog(log).then((newEntry) => setAuditLogs((prev) => [newEntry, ...prev]));
      showToast(`User @${targetHandle} permanently deleted.`);
    } catch (err) {
      console.error("Failed to delete user:", err);
      showToast("Failed to delete user. Please try again.", "error");
    }
  };

  const handleAdminUpdateUserReliability = (userId, newScore) => {
    setUsersList((prev) =>
      prev.map((u) =>
        u.id === userId || u.handle === userId ? { ...u, reliability: newScore } : u
      )
    );
    api.updateUser(userId, { reliability: newScore });
    showToast(`Reliability score updated to ${newScore}%`);
  };

  const handleAddPlatformTag = (tag) => {
    api.addTag(tag).then((updatedTags) => {
      setPlatformTags(updatedTags);
      const log = {
        admin: currentUser ? `${currentUser.name} (@${currentUser.handle})` : "Administrator",
        action: "ADD_TAG",
        target: tag,
        details: "Added official platform tag to taxonomy",
      };
      api.addAuditLog(log).then((newEntry) => setAuditLogs((prev) => [newEntry, ...prev]));
    });
  };

  const handleRemovePlatformTag = (tag) => {
    api.removeTag(tag).then((updatedTags) => {
      setPlatformTags(updatedTags);
      const log = {
        admin: currentUser ? `${currentUser.name} (@${currentUser.handle})` : "Administrator",
        action: "REMOVE_TAG",
        target: tag,
        details: "Removed tag from official platform taxonomy",
      };
      api.addAuditLog(log).then((newEntry) => setAuditLogs((prev) => [newEntry, ...prev]));
    });
  };

  const handleCreateAnnouncement = (annData) => {
    api.createAnnouncement(annData).then((newAnn) => {
      setAnnouncements((prev) => [newAnn, ...prev]);
      const log = {
        admin: currentUser ? `${currentUser.name} (@${currentUser.handle})` : "Administrator",
        action: "BROADCAST",
        target: newAnn.title,
        details: newAnn.message,
      };
      api.addAuditLog(log).then((newEntry) => setAuditLogs((prev) => [newEntry, ...prev]));
    });
  };

  const handleDeleteAnnouncement = (id) => {
    api.deleteAnnouncement(id).then(() => {
      setAnnouncements((prev) => prev.filter((a) => a.id !== id));
      showToast("Announcement broadcast deleted.");
    });
  };

  const handleAddAuditLog = (entry) =>
    api.addAuditLog(entry).then((newEntry) => setAuditLogs((prev) => [newEntry, ...prev]));

  return {
    usersList,
    setUsersList,
    reportsList,
    platformTags,
    auditLogs,
    announcements,
    dismissedAnnouncements,
    setDismissedAnnouncements,
    handleRateUser,
    handleUpdateProfile,
    handleOpenReport,
    handleSubmitReport,
    handleResolveReport,
    handleDismissReport,
    handleAdminDeleteLobby,
    handleAdminForceCompleteLobby,
    handleAdminTogglePinLobby,
    handleAdminBanUser,
    handleAdminUnbanUser,
    handleAdminUpdateUserRole,
    handleAdminDeleteUser,
    handleAdminUpdateUserReliability,
    handleAddPlatformTag,
    handleRemovePlatformTag,
    handleCreateAnnouncement,
    handleDeleteAnnouncement,
    handleAddAuditLog,
  };
}
