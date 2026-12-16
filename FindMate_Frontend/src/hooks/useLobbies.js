import { useState, useEffect, useMemo } from "react";
import { api } from "../api/index.js";
import { lobbies as initialLobbies } from "../data/lobbies.js";
import { applicants as initialApplicants } from "../data/applicants.js";

const CATEGORY_COLORS = {
  Gaming: "#0856C8",
  Coding: "#10B981",
  Sports: "#F59E0B",
  Study: "#0F5C66",
  Fitness: "#06B6D4",
  Music: "#EC4899",
};

export function useLobbies({
  isAuthed,
  currentUser,
  openAuth,
  showToast,
  setDmList,
  setNotifsList,
  setUsersList,
  markNotifRead,
  setApplyingLobby,
  editingLobby,
  setReviewingApplicant,
  setActiveApplicantsLobbyId,
  setAcceptedModalData,
  setActiveChatLobbyId,
  setRatingLobby,
}) {
  const [lobbiesList, setLobbiesList] = useState(initialLobbies);
  const [applicantsList, setApplicantsList] = useState(initialApplicants);
  const [pendingLobbyIds, setPendingLobbyIds] = useState(new Set());
  const [acceptedLobbyIds, setAcceptedLobbyIds] = useState(new Set());

  useEffect(() => {
    api.getLobbies().then((data) => setLobbiesList(Array.isArray(data) ? data : []));
    api.getApplicants().then((data) => setApplicantsList(Array.isArray(data) ? data : []));
  }, []);

  useEffect(() => {
    const handle = currentUser?.handle || "default";
    api.getPendingLobbyIds(handle).then(setPendingLobbyIds);
    api.getAcceptedLobbyIds(handle).then((ids) => {
      setAcceptedLobbyIds(ids instanceof Set ? ids : new Set());
    });
  }, [currentUser?.handle]);

  const currentUserHandle = currentUser?.handle?.toLowerCase();
  const currentUserId = currentUser?.id;

  const computedAcceptedLobbyIds = useMemo(() => {
    const ids = new Set();
    if (acceptedLobbyIds instanceof Set) {
      acceptedLobbyIds.forEach((id) => ids.add(String(id)));
    }
    if (currentUserHandle || currentUserId) {
      const latestAppPerLobby = new Map();
      applicantsList.forEach((a, idx) => {
        const match =
          (currentUserHandle && a.handle?.toLowerCase() === currentUserHandle) ||
          (currentUserId && a.userId === currentUserId);
        if (match) {
          const lobbyId = String(a.lobbyId);
          const current = latestAppPerLobby.get(lobbyId);
          if (!current) {
            latestAppPerLobby.set(lobbyId, { app: a, idx });
          } else {
            const thisTime = new Date(a.createdAt || a.updatedAt || 0).getTime();
            const currTime = new Date(current.app.createdAt || current.app.updatedAt || 0).getTime();
            if (thisTime > currTime || (thisTime === currTime && idx < current.idx)) {
              latestAppPerLobby.set(lobbyId, { app: a, idx });
            }
          }
        }
      });

      latestAppPerLobby.forEach(({ app }, lobbyId) => {
        if (app.status === "accepted") {
          ids.add(lobbyId);
        } else {
          ids.delete(lobbyId);
        }
      });
    }
    return ids;
  }, [acceptedLobbyIds, applicantsList, currentUserHandle, currentUserId]);

  const computedPendingLobbyIds = useMemo(() => {
    const ids = new Set();
    if (pendingLobbyIds instanceof Set) {
      pendingLobbyIds.forEach((id) => ids.add(String(id)));
    }
    if (currentUserHandle || currentUserId) {
      const latestAppPerLobby = new Map();
      applicantsList.forEach((a, idx) => {
        const match =
          (currentUserHandle && a.handle?.toLowerCase() === currentUserHandle) ||
          (currentUserId && a.userId === currentUserId);
        if (match) {
          const lobbyId = String(a.lobbyId);
          const current = latestAppPerLobby.get(lobbyId);
          if (!current) {
            latestAppPerLobby.set(lobbyId, { app: a, idx });
          } else {
            const thisTime = new Date(a.createdAt || a.updatedAt || 0).getTime();
            const currTime = new Date(current.app.createdAt || current.app.updatedAt || 0).getTime();
            if (thisTime > currTime || (thisTime === currTime && idx < current.idx)) {
              latestAppPerLobby.set(lobbyId, { app: a, idx });
            }
          }
        }
      });

      latestAppPerLobby.forEach(({ app }, lobbyId) => {
        if (app.status === "pending") {
          ids.add(lobbyId);
        } else {
          ids.delete(lobbyId);
        }
      });
    }
    return ids;
  }, [pendingLobbyIds, applicantsList, currentUserHandle, currentUserId]);

  const handleJoinLobby = (lobbyId) => {
    if (!isAuthed) {
      openAuth("signin");
      return;
    }
    if (currentUser?.isBanned) {
      showToast("Your account is suspended. You cannot apply to or join lobbies.", "error");
      return;
    }
    const strId = String(lobbyId);
    if (computedPendingLobbyIds.has(strId)) {
      showToast("You've already applied to this lobby.");
      return;
    }
    if (computedAcceptedLobbyIds.has(strId)) {
      showToast("You are already a member of this lobby!");
      return;
    }

    const lobby = lobbiesList.find((l) => String(l.id) === strId);
    if (!lobby) return;

    const isHost =
      (currentUser?.handle && lobby.handle?.toLowerCase() === currentUser.handle.toLowerCase()) ||
      (currentUser?.name && lobby.host?.toLowerCase() === currentUser.name.toLowerCase());
    if (isHost) {
      showToast("You are the host of this lobby.");
      return;
    }

    setApplyingLobby(lobby);
  };

  const handleConfirmApply = ({ lobbyId, message }) => {
    const strId = String(lobbyId);
    const lobby = lobbiesList.find((l) => String(l.id) === strId);
    if (!lobby) return;

    if (!currentUser) {
      openAuth("signin");
      return;
    }

    if (currentUser?.isBanned) {
      showToast("Your account is suspended. You cannot apply to lobbies.", "error");
      setApplyingLobby(null);
      return;
    }

    const isHost =
      (currentUser?.handle && lobby.handle?.toLowerCase() === currentUser.handle.toLowerCase()) ||
      (currentUser?.name && lobby.host?.toLowerCase() === currentUser.name.toLowerCase());
    if (isHost) {
      showToast("You are the host of this lobby.");
      setApplyingLobby(null);
      return;
    }

    setPendingLobbyIds((prev) => {
      const next = new Set([...prev, strId]);
      api.savePendingLobbyIds(currentUser?.handle || "default", next);
      return next;
    });

    const hostHandle = (lobby.handle || "").replace(/^@/, "");
    const cleanUserHandle = (currentUser?.handle || "").replace(/^@/, "").toLowerCase();
    const newApp = {
      id: `app_${Date.now()}`,
      lobbyId: strId,
      name: currentUser.name,
      handle: currentUser.handle,
      avatar: currentUser.avatar,
      tags: currentUser.tags,
      reliability: currentUser.reliability,
      teamUps: currentUser.teamUps,
      status: "pending",
      message,
      hostHandle,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setApplicantsList((prev) => [
      newApp,
      ...prev.filter(
        (a) =>
          !(
            String(a.lobbyId) === strId &&
            ((cleanUserHandle && (a.handle || "").replace(/^@/, "").toLowerCase() === cleanUserHandle) ||
              (currentUser?.id && a.userId === currentUser.id))
          )
      ),
    ]);

    api.addApplicant(newApp).then((saved) => {
      if (saved && saved.id) {
        setApplicantsList((prev) =>
          prev.map((a) => (a.id === newApp.id ? { ...newApp, ...saved } : a))
        );
      }
      api.getApplicants().then((data) => {
        if (Array.isArray(data)) setApplicantsList(data);
      });
      api.getLobbies().then((data) => {
        if (Array.isArray(data)) setLobbiesList(data);
      });
    });

    setLobbiesList((prev) =>
      prev.map((l) =>
        String(l.id) === strId ? { ...l, pending: (l.pending || 0) + 1 } : l
      )
    );

    setApplyingLobby(null);
    showToast("Application submitted with your pitch note!");
  };

  const handleCancelApplication = async (lobbyId) => {
    const strId = String(lobbyId);
    const lobby = lobbiesList.find((l) => String(l.id) === strId);

    setPendingLobbyIds((prev) => {
      const next = new Set([...prev].filter((id) => String(id) !== strId));
      api.savePendingLobbyIds(currentUser?.handle || "default", next);
      return next;
    });

    const targetApp = applicantsList.find(
      (a) =>
        String(a.lobbyId) === strId &&
        ((currentUser?.handle && a.handle?.toLowerCase() === currentUser.handle.toLowerCase()) ||
          (currentUser?.id && a.userId === currentUser.id)) &&
        a.status === "pending"
    );

    setApplicantsList((prev) =>
      prev.map((a) =>
        (targetApp && a.id === targetApp.id) ||
        (String(a.lobbyId) === strId &&
          currentUser?.handle &&
          a.handle?.toLowerCase() === currentUser.handle.toLowerCase() &&
          a.status === "pending")
          ? { ...a, status: "cancelled" }
          : a
      )
    );

    setLobbiesList((prev) =>
      prev.map((l) =>
        String(l.id) === strId ? { ...l, pending: Math.max(0, (l.pending || 1) - 1) } : l
      )
    );

    try {
      await api.cancelApplication(strId, targetApp?.id, currentUser?.handle || currentUser?.id);
    } catch (err) {
      console.warn("[App] cancelApplication error:", err.message);
    }

    api.getApplicants().then((data) => {
      if (Array.isArray(data)) setApplicantsList(data);
    });
    api.getLobbies().then((data) => {
      if (Array.isArray(data)) setLobbiesList(data);
    });

    showToast(`Request to join "${lobby?.title || "lobby"}" was cancelled.`);
  };

  const handleAcceptApplicant = (applicant) => {
    const lobby = lobbiesList.find((l) => String(l.id) === String(applicant.lobbyId));
    const hostHandle = lobby?.handle || currentUser?.handle || "host";
    const appHandle = applicant.handle || "player";
    const cleanHostHandle = hostHandle.replace(/^@/, "");
    const cleanAppHandle = appHandle.replace(/^@/, "");
    const threadId = `dm_${cleanHostHandle}_${cleanAppHandle}`;

    setApplicantsList((prev) =>
      prev.map((a) =>
        String(a.id) === String(applicant.id) ? { ...a, status: "accepted" } : a
      )
    );

    if (lobby) {
      setLobbiesList((prev) =>
        prev.map((l) =>
          String(l.id) === String(applicant.lobbyId)
            ? {
                ...l,
                joined: Math.min(l.joined + 1, l.max),
                pending: Math.max(0, (l.pending || 1) - 1),
                chatMessages: [
                  ...(l.chatMessages || []),
                  {
                    id: `sys_${Date.now()}`,
                    type: "system",
                    text: `${applicant.name} was accepted and joined the team! 🎉`,
                  },
                ],
              }
            : l
        )
      );
    }

    api.getAcceptedLobbyIds(cleanAppHandle).then((existingIds) => {
      const nextSet = new Set(existingIds instanceof Set ? existingIds : []);
      nextSet.add(String(applicant.lobbyId));
      api.saveAcceptedLobbyIds(cleanAppHandle, nextSet);
    });

    api
      .updateApplicantStatus(applicant.id, "accepted")
      .then(() => {
        api.getApplicants().then((data) => setApplicantsList(Array.isArray(data) ? data : []));
        api.getLobbies().then((data) => setLobbiesList(Array.isArray(data) ? data : []));
        api.getDMThreads().then((data) => setDmList(Array.isArray(data) ? data : []));
      })
      .catch((err) => {
        console.warn("Failed to accept applicant:", err);
      });

    const newDM = {
      id: threadId,
      user: applicant.name,
      handle: applicant.handle,
      avatar: applicant.avatar,
      lobbyContext: lobby?.title || "Lobby",
      participants: [cleanHostHandle, cleanAppHandle],
      unread: 1,
      messages: [
        {
          id: `m_${Date.now()}`,
          sender: applicant.name,
          avatar: applicant.avatar,
          text: "Thanks for accepting me! Really excited to team up with you 🙌",
          time: "Just now",
        },
      ],
    };

    api.createDMThread(newDM);
    setDmList((prev) =>
      prev.some((t) => t.id === threadId) ? prev : [newDM, ...prev]
    );

    setNotifsList((prev) =>
      prev.map((n) =>
        String(n.applicantId) === String(applicant.id)
          ? {
              ...n,
              unread: false,
              icon: "✅",
              text: `✅ You approved ${applicant.name}'s request to join "${lobby?.title || "lobby"}"`,
            }
          : n
      )
    );

    setReviewingApplicant(null);
    setActiveApplicantsLobbyId(null);
    setAcceptedModalData({
      name: applicant.name,
      lobbyTitle: lobby?.title || "Lobby",
      lobbyId: applicant.lobbyId,
      threadId,
    });
  };

  const handleDeclineApplicant = (applicant) => {
    api.updateApplicantStatus(applicant.id, "declined").then(() => {
      api.getApplicants().then((data) => setApplicantsList(Array.isArray(data) ? data : []));
      api.getLobbies().then((data) => setLobbiesList(Array.isArray(data) ? data : []));
    });
    setApplicantsList((prev) =>
      prev.map((a) =>
        String(a.id) === String(applicant.id) ? { ...a, status: "declined" } : a
      )
    );
    const lobby = lobbiesList.find((l) => String(l.id) === String(applicant.lobbyId));
    setNotifsList((prev) =>
      prev.map((n) =>
        String(n.applicantId) === String(applicant.id)
          ? {
              ...n,
              unread: false,
              icon: "❌",
              text: `❌ You declined ${applicant.name}'s request${lobby ? ` for "${lobby.title}"` : ""}`,
            }
          : n
      )
    );
    setReviewingApplicant(null);

    const appHandle = (applicant.handle || "").replace(/^@/, "");
    if (appHandle) {
      const declineNotif = {
        id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        recipient: appHandle,
        recipientId: appHandle,
        icon: "ℹ️",
        title: "Application Update",
        text: `Your request to join "${lobby?.title || "Lobby"}" was not accepted.`,
        unread: true,
        type: "lobby_declined",
        lobbyId: String(applicant.lobbyId),
        time: "Just now",
        createdAt: new Date().toISOString(),
      };
      setNotifsList((prev) => [declineNotif, ...prev]);
      api.addNotification(declineNotif);
    }

    showToast(`${applicant.name} declined.`);
  };

  const handleNotifClickApply = (applicantId, notifId) => {
    markNotifRead(notifId);
    const targetId = String(applicantId);
    const applicant = applicantsList.find(
      (a) => String(a.id) === targetId || String(a.userId) === targetId
    );
    if (!applicant) {
      api.getApplicants().then((fresh) => {
        if (Array.isArray(fresh)) {
          setApplicantsList(fresh);
          const found = fresh.find(
            (a) => String(a.id) === targetId || String(a.userId) === targetId
          );
          if (found) {
            if (found.status !== "pending") {
              showToast("This request was already handled.");
              return;
            }
            setReviewingApplicant(found);
            return;
          }
        }
        showToast("Applicant not found.");
      });
      return;
    }
    if (applicant.status !== "pending") {
      showToast("This request was already handled.");
      return;
    }
    setReviewingApplicant(applicant);
  };

  const handleStatusChange = (lobbyId, newStatus) => {
    api.updateLobbyStatus(lobbyId, newStatus);
    setLobbiesList((prev) =>
      prev.map((l) => (l.id === lobbyId ? { ...l, status: newStatus } : l))
    );
    showToast(`Lobby status updated to ${newStatus}`);
  };

  const handleCompleteLobby = (lobbyId) => {
    const target = lobbiesList.find((l) => l.id === lobbyId);
    if (!target) return;

    api.updateLobbyStatus(lobbyId, "Completed");
    setLobbiesList((prev) =>
      prev.map((l) => (l.id === lobbyId ? { ...l, status: "Completed" } : l))
    );

    setUsersList((prev) =>
      prev.map((u) => {
        if (
          u.handle.toLowerCase() === target.handle?.toLowerCase() ||
          u.name.toLowerCase() === target.host?.toLowerCase()
        ) {
          return {
            ...u,
            roomsCompleted: (u.roomsCompleted || 0) + 1,
          };
        }
        return u;
      })
    );

    setActiveChatLobbyId(null);
    setRatingLobby(target);

    const strLobbyId = String(lobbyId);
    const hostHandle = (target.handle || "").replace(/^@/, "").toLowerCase();
    const membersToNotify = applicantsList.filter(
      (a) => String(a.lobbyId) === strLobbyId && a.status === "accepted"
    );
    membersToNotify.forEach((m) => {
      const mHandle = (m.handle || "").replace(/^@/, "");
      if (mHandle && mHandle.toLowerCase() !== hostHandle) {
        const compNotif = {
          id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          recipient: mHandle,
          recipientId: mHandle,
          icon: "🏆",
          title: "Lobby Completed",
          text: `🏆 Squad for "${target.title}" has been completed! Leave a review for your teammates.`,
          unread: true,
          type: "lobby_completed",
          lobbyId: strLobbyId,
          time: "Just now",
          createdAt: new Date().toISOString(),
        };
        setNotifsList((prev) => [compNotif, ...prev]);
        api.addNotification(compNotif);
      }
    });

    showToast(`🏆 Lobby "${target.title}" completed! Please rate your teammates.`);
  };

  const handleCreateLobby = (payload) => {
    if (!currentUser) {
      openAuth("signin");
      return;
    }
    if (currentUser?.isBanned) {
      showToast("Your account is suspended. You cannot create new lobbies.", "error");
      return;
    }

    const isObj = typeof payload === "object" && payload !== null;
    const title = isObj ? payload.title : payload;
    const category = isObj ? payload.category || "Gaming" : "Gaming";
    const tags =
      isObj && Array.isArray(payload.tags) && payload.tags.length > 0
        ? payload.tags
        : [`#${category.toLowerCase()}`];
    const max = isObj ? Number(payload.max) || 4 : 4;
    const description =
      isObj && payload.description
        ? payload.description
        : "Looking for reliable teammates!";
    const locMode = isObj ? payload.locMode : "digital";
    const location = locMode === "digital" ? "Discord" : "In-Person";
    const locationDetail =
      isObj && payload.locationValue
        ? payload.locationValue
        : locMode === "digital"
          ? "discord.gg/lobby"
          : "Campus Center";
    const dateTime = isObj ? payload.dateTime : "";

    const newLobby = {
      host: currentUser.name,
      handle: currentUser.handle,
      avatar: currentUser.avatar,
      title,
      location,
      locationDetail,
      tags,
      max,
      description,
      category,
      color: CATEGORY_COLORS[category] || "#0856C8",
      dateTime,
    };

    api.createLobby(newLobby).then((created) => {
      setLobbiesList((prev) => [created, ...prev]);
      setAcceptedLobbyIds((prev) => {
        const next = new Set([...prev, created.id]);
        api.saveAcceptedLobbyIds(currentUser?.handle || "default", next);
        return next;
      });
      showToast(`Lobby "${title}" posted!`);
    });
  };

  const handleSaveEditLobby = (data) => {
    const lobbyId = data.id || editingLobby?.id;
    if (!lobbyId) return;

    const locMode = data.locMode;
    const location = locMode === "digital" ? "Discord" : "In-Person";
    const locationDetail =
      data.locationValue ||
      (locMode === "digital" ? "discord.gg/findmate" : "Campus Center");

    const updates = {
      title: data.title,
      category: data.category,
      description: data.description,
      tags: data.tags,
      max: Number(data.max) || 4,
      location,
      locationDetail,
      color: CATEGORY_COLORS[data.category] || "#0856C8",
      time: data.dateTime || "Just now",
    };

    setLobbiesList((prev) =>
      prev.map((l) => (String(l.id) === String(lobbyId) ? { ...l, ...updates } : l))
    );

    api
      .updateLobby(lobbyId, updates)
      .then((saved) => {
        if (saved) {
          setLobbiesList((prev) =>
            prev.map((l) => (String(l.id) === String(lobbyId) ? { ...l, ...saved } : l))
          );
        }
        showToast("Lobby updated successfully! ✦", "success");
      })
      .catch((err) => {
        console.warn("Failed to update lobby:", err.message);
        showToast("Failed to update lobby.", "error");
      });
  };

  const handleRemoveMember = (lobbyId, member) => {
    const strLobbyId = String(lobbyId);
    const memberHandle = (member.handle || "").replace(/^@/, "").toLowerCase();
    const memberName = (member.name || "").toLowerCase();

    const app = applicantsList.find(
      (a) =>
        String(a.lobbyId) === strLobbyId &&
        ((memberHandle && a.handle?.toLowerCase() === memberHandle) ||
          (memberName && a.name?.toLowerCase() === memberName)) &&
        a.status === "accepted"
    );

    const applicantId = app ? app.id : member.id;

    if (app) {
      setApplicantsList((prev) =>
        prev.map((a) => (a.id === app.id ? { ...a, status: "removed" } : a))
      );
    }

    setLobbiesList((prev) =>
      prev.map((l) => {
        if (String(l.id) === strLobbyId) {
          const newJoined = Math.max(1, (l.joined || 1) - 1);
          const newStatus =
            l.status === "Full" && newJoined < l.max ? "Open" : l.status;
          return { ...l, joined: newJoined, status: newStatus };
        }
        return l;
      })
    );

    setAcceptedLobbyIds((prev) => {
      const next = new Set(prev);
      next.delete(strLobbyId);
      api.saveAcceptedLobbyIds(
        memberHandle || currentUser?.handle || "default",
        next
      );
      return next;
    });

    setPendingLobbyIds((prev) => {
      const next = new Set(prev);
      next.delete(strLobbyId);
      api.savePendingLobbyIds(
        memberHandle || currentUser?.handle || "default",
        next
      );
      return next;
    });

    if (applicantId) {
      api
        .removeApplicant(applicantId)
        .then(() => {
          showToast(`Removed @${memberHandle || memberName} from squad.`, "info");
        })
        .catch((err) => {
          console.warn("Failed to remove applicant:", err.message);
        });
    }
  };

  return {
    lobbiesList,
    setLobbiesList,
    applicantsList,
    setApplicantsList,
    computedAcceptedLobbyIds,
    computedPendingLobbyIds,
    handleJoinLobby,
    handleConfirmApply,
    handleCancelApplication,
    handleAcceptApplicant,
    handleDeclineApplicant,
    handleNotifClickApply,
    handleStatusChange,
    handleCompleteLobby,
    handleCreateLobby,
    handleSaveEditLobby,
    handleRemoveMember,
  };
}
