import { useState, useEffect, useMemo } from "react";
import { api } from "../api/index.js";

export function useMessaging({
  currentUser,
  dmList,
  setDmList,
  activeChatLobbyId,
  setActiveChatLobbyId,
  activeDMThreadId,
  setActiveDMThreadId,
  lobbiesList,
  setLobbiesList,
  computedAcceptedLobbyIds,
  showToast,
  setAcceptedModalData,
  setActiveApplicantsLobbyId,
  setShowNotifsDropdown,
}) {
  const [deletedGroupChatIds, setDeletedGroupChatIds] = useState(new Set());
  const [deletedDMThreadIds, setDeletedDMThreadIds] = useState(new Set());

  const [readGroupChatCounts, setReadGroupChatCounts] = useState(() => {
    try {
      const saved = localStorage.getItem(
        `findmate_read_group_chats_${currentUser?.handle || "guest"}`
      );
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    api.getDMThreads().then((data) => setDmList(Array.isArray(data) ? data : []));
  }, []);

  useEffect(() => {
    if (currentUser?.handle) {
      api.getDeletedGroupChatIds(currentUser.handle).then((ids) => {
        if (ids) setDeletedGroupChatIds(ids);
      });
      api.getDeletedDMThreadIds(currentUser.handle).then((ids) => {
        if (ids) setDeletedDMThreadIds(ids);
      });
      try {
        const saved = localStorage.getItem(`findmate_read_group_chats_${currentUser.handle}`);
        setReadGroupChatCounts(saved ? JSON.parse(saved) : {});
      } catch {
        setReadGroupChatCounts({});
      }
    } else {
      setDeletedGroupChatIds(new Set());
      setDeletedDMThreadIds(new Set());
    }
  }, [currentUser?.handle]);

  // Initial group chat message loader whenever user or lobby list changes
  useEffect(() => {
    if (!currentUser) return;
    const myH = (currentUser.handle || "").replace(/^@/, "").toLowerCase();
    const myN = (currentUser.name || "").toLowerCase();

    const userLobbies = lobbiesList.filter((l) => {
      const isHost =
        (myH && l.handle?.toLowerCase() === myH) ||
        (myN && l.host?.toLowerCase() === myN);
      const isAccepted =
        computedAcceptedLobbyIds.has(String(l.id)) ||
        computedAcceptedLobbyIds.has(l.id);
      return isHost || isAccepted;
    });

    userLobbies.forEach((lobby) => {
      api
        .getChatMessages(lobby.id)
        .then((freshMsgs) => {
          if (Array.isArray(freshMsgs) && freshMsgs.length > 0) {
            setLobbiesList((prev) =>
              prev.map((l) =>
                String(l.id) === String(lobby.id)
                  ? { ...l, chatMessages: freshMsgs }
                  : l
              )
            );
          }
        })
        .catch(() => {});
    });
  }, [currentUser?.handle, lobbiesList.length, computedAcceptedLobbyIds.size]);

  const userDMList = useMemo(() => {
    if (!currentUser) return [];
    const myHandle = (currentUser.handle || "").replace(/^@/, "").toLowerCase();
    const myName = (currentUser.name || "").toLowerCase();

    return dmList.filter((t) => {
      if (deletedDMThreadIds.has(String(t.id))) return false;

      if (Array.isArray(t.participants) && t.participants.length > 0) {
        return t.participants.some((p) => {
          const cleanP = String(p).replace(/^@/, "").toLowerCase();
          return cleanP === myHandle || cleanP === myName;
        });
      }

      const parts = String(t.id).replace(/^dm_/, "").split("_");
      if (parts.length >= 2) {
        const p0 = parts[0].toLowerCase();
        const p1 = parts[1].toLowerCase();
        return p0 === myHandle || p1 === myHandle || p0 === myName || p1 === myName;
      }

      if (Array.isArray(t.messages) && t.messages.length > 0) {
        return t.messages.some((m) => {
          const sender = (m.sender || "").replace(/^@/, "").toLowerCase();
          const rec = (m.recipient || "").replace(/^@/, "").toLowerCase();
          return (
            sender === myHandle ||
            rec === myHandle ||
            sender === myName ||
            rec === myName
          );
        });
      }

      return false;
    });
  }, [dmList, currentUser, deletedDMThreadIds]);

  const unreadDMCount = useMemo(() => {
    if (!currentUser) return 0;
    const myName = (currentUser.name || "").toLowerCase();
    const myHandle = (currentUser.handle || "").replace(/^@/, "").toLowerCase();

    return userDMList.reduce((acc, thread) => {
      if (thread.id === activeDMThreadId) return acc;

      const msgs = thread.messages || [];
      const unreadMsgs = msgs.filter((m) => {
        const sender = (m.sender || "").replace(/^@/, "").toLowerCase();
        const isFromMe =
          sender === myHandle || sender === myName || sender === "you";
        return !isFromMe && m.isRead === false;
      });

      if (unreadMsgs.length > 0) {
        return acc + unreadMsgs.length;
      }
      return acc + (thread.unread || 0);
    }, 0);
  }, [userDMList, currentUser, activeDMThreadId]);

  const unreadGroupCount = useMemo(() => {
    if (!currentUser) return 0;
    const myHandle = (currentUser.handle || "").replace(/^@/, "").toLowerCase();
    const myName = (currentUser.name || "").toLowerCase();

    const userLobbies = lobbiesList.filter((l) => {
      const strId = String(l.id);
      if (deletedGroupChatIds.has(strId)) return false;

      const isHost =
        (myHandle && l.handle?.toLowerCase() === myHandle) ||
        (myName && l.host?.toLowerCase() === myName);
      const isAccepted =
        computedAcceptedLobbyIds.has(strId) ||
        computedAcceptedLobbyIds.has(l.id);
      return isHost || isAccepted;
    });

    return userLobbies.reduce((total, lobby) => {
      if (String(lobby.id) === String(activeChatLobbyId)) return total;
      const msgs = lobby.chatMessages || [];
      const readCount = readGroupChatCounts[String(lobby.id)] ?? 0;
      const unread = msgs.slice(readCount).filter((m) => {
        const sender = (m.sender || "").replace(/^@/, "").toLowerCase();
        const isSystem = m.type === "system" || sender === "system";
        return (
          !isSystem &&
          sender !== myHandle &&
          sender !== myName &&
          sender !== "you"
        );
      });
      return total + unread.length;
    }, 0);
  }, [
    lobbiesList,
    computedAcceptedLobbyIds,
    currentUser,
    activeChatLobbyId,
    readGroupChatCounts,
    deletedGroupChatIds,
  ]);

  const totalUnreadMessages = unreadDMCount + unreadGroupCount;
  const activeDMThread = dmList.find((t) => t.id === activeDMThreadId);
  const activeChatLobby = lobbiesList.find(
    (l) => String(l.id) === String(activeChatLobbyId)
  );

  const openGroupChat = (lobbyId) => {
    const strId = String(lobbyId);
    setActiveChatLobbyId(strId);
    setAcceptedModalData(null);
    setActiveApplicantsLobbyId(null);
    setShowNotifsDropdown(false);

    const targetLobby = lobbiesList.find((l) => String(l.id) === strId);
    const msgCount = targetLobby?.chatMessages?.length || 0;
    setReadGroupChatCounts((prev) => {
      const next = { ...prev, [strId]: msgCount };
      if (currentUser?.handle) {
        localStorage.setItem(
          `findmate_read_group_chats_${currentUser.handle}`,
          JSON.stringify(next)
        );
      }
      return next;
    });

    api.getChatMessages(strId).then((messages) => {
      if (Array.isArray(messages) && messages.length > 0) {
        setLobbiesList((prev) =>
          prev.map((l) =>
            String(l.id) === strId ? { ...l, chatMessages: messages } : l
          )
        );
        setReadGroupChatCounts((prev) => {
          const next = { ...prev, [strId]: messages.length };
          if (currentUser?.handle) {
            localStorage.setItem(
              `findmate_read_group_chats_${currentUser.handle}`,
              JSON.stringify(next)
            );
          }
          return next;
        });
      }
    });
  };

  const openDMThread = (threadId, userName, userHandle, userAvatar) => {
    let targetId = threadId;
    let targetName = userName;
    let targetHandle = userHandle;
    let targetAvatar = userAvatar;

    if (typeof threadId === "object" && threadId !== null) {
      const obj = threadId;
      targetName = obj.name || obj.host || obj.user || "User";
      targetHandle = obj.handle || "";
      targetAvatar =
        obj.avatar || (targetName ? targetName.slice(0, 2).toUpperCase() : "ME");
      targetId = null;
    }

    const cleanTargetHandle = targetHandle
      ? String(targetHandle).replace(/^@/, "").toLowerCase()
      : "";
    const cleanMyHandle = currentUser?.handle
      ? String(currentUser.handle).replace(/^@/, "").toLowerCase()
      : "me";

    if (!targetId || targetId === "null") {
      const pairKeyA = `dm_${cleanMyHandle}_${cleanTargetHandle}`;
      const pairKeyB = `dm_${cleanTargetHandle}_${cleanMyHandle}`;

      const existing = dmList.find(
        (t) => t.id === pairKeyA || t.id === pairKeyB
      );
      if (existing) {
        targetId = existing.id;
        if (!targetName) targetName = existing.user;
        if (!targetAvatar) targetAvatar = existing.avatar;
      } else {
        targetId = pairKeyA;
      }
    }

    if (targetId) {
      setDmList((prev) => {
        const found = prev.find((t) => t.id === targetId);
        if (!found) {
          const newThread = {
            id: targetId,
            user: targetName || cleanTargetHandle || "Teammate",
            handle: cleanTargetHandle ? `@${cleanTargetHandle}` : "",
            avatar: targetAvatar || "ME",
            participants: [cleanMyHandle, cleanTargetHandle],
            lobbyContext: "Direct Message",
            unread: 0,
            messages: [],
          };
          api.createDMThread(newThread);
          return [newThread, ...prev];
        }
        return prev.map((t) => (t.id === targetId ? { ...t, unread: 0 } : t));
      });

      setActiveDMThreadId(targetId);
      api.markDMThreadRead(targetId);

      api.getDMMessages(targetId).then((msgs) => {
        if (Array.isArray(msgs) && msgs.length > 0) {
          setDmList((prev) =>
            prev.map((t) => (t.id === targetId ? { ...t, messages: msgs } : t))
          );
        }
      });
    }

    setAcceptedModalData(null);
    setShowNotifsDropdown(false);
  };

  const handleMessageHost = (lobby) => {
    openDMThread(lobby);
  };

  const handleDeleteGroupChat = (lobbyId) => {
    const strId = String(lobbyId);

    setDeletedGroupChatIds((prev) => {
      const next = new Set([...prev, strId]);
      if (currentUser?.handle) {
        api.saveDeletedGroupChatIds(currentUser.handle, next);
      }
      return next;
    });

    setLobbiesList((prev) =>
      prev.map((l) => (String(l.id) === strId ? { ...l, chatMessages: [] } : l))
    );

    setReadGroupChatCounts((prev) => {
      const next = { ...prev, [strId]: 0 };
      if (currentUser?.handle) {
        localStorage.setItem(
          `findmate_read_group_chats_${currentUser.handle}`,
          JSON.stringify(next)
        );
      }
      return next;
    });

    if (String(activeChatLobbyId) === strId) {
      setActiveChatLobbyId(null);
    }

    api
      .deleteLobbyChat(strId)
      .then(() => {
        showToast("Group chat removed from list.", "info");
      })
      .catch(() => {});
  };

  const handleDeleteDM = (threadId) => {
    const strId = String(threadId);

    setDeletedDMThreadIds((prev) => {
      const next = new Set([...prev, strId]);
      if (currentUser?.handle) {
        api.saveDeletedDMThreadIds(currentUser.handle, next);
      }
      return next;
    });

    setDmList((prev) => prev.filter((t) => String(t.id) !== strId));

    if (String(activeDMThreadId) === strId) {
      setActiveDMThreadId("");
    }

    showToast("Direct message removed from list.", "info");
  };

  const handleSendGroupChatMessage = (lobbyId, text) => {
    if (currentUser?.isBanned) {
      showToast("Your account is suspended. You cannot send messages.", "error");
      return;
    }
    if (
      activeChatLobby?.status === "Completed" ||
      activeChatLobby?.status === "Closed"
    ) {
      showToast("Chat is disabled for completed or closed lobbies.", "error");
      return;
    }
    const senderName = currentUser?.name || "Player";
    const senderAvatar =
      currentUser?.avatar ||
      (currentUser?.name
        ? currentUser.name
            .trim()
            .split(/\s+/)
            .map((w) => w[0])
            .join("")
            .toUpperCase()
            .substring(0, 2)
        : "ME");
    const newMsg = {
      id: String(Date.now()),
      sender: senderName,
      avatar: senderAvatar,
      text,
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    setLobbiesList((prev) =>
      prev.map((l) =>
        String(l.id) === String(lobbyId)
          ? { ...l, chatMessages: [...(l.chatMessages || []), newMsg] }
          : l
      )
    );
    setReadGroupChatCounts((prev) => {
      const current = prev[String(lobbyId)] || 0;
      const next = { ...prev, [String(lobbyId)]: current + 1 };
      if (currentUser?.handle) {
        localStorage.setItem(
          `findmate_read_group_chats_${currentUser.handle}`,
          JSON.stringify(next)
        );
      }
      return next;
    });
    api.sendLobbyMessage(lobbyId, text, senderName, senderAvatar).then((saved) => {
      if (saved && saved.id) {
        setLobbiesList((prev) =>
          prev.map((l) =>
            String(l.id) === String(lobbyId)
              ? {
                  ...l,
                  chatMessages: (l.chatMessages || []).map((m) =>
                    m.id === newMsg.id ? { ...newMsg, ...saved } : m
                  ),
                }
              : l
          )
        );
      }
    });
  };

  const handleSendDMMessage = (threadId, text) => {
    if (currentUser?.isBanned) {
      showToast("Your account is suspended. You cannot send messages.", "error");
      return;
    }
    const senderName = currentUser?.name || "Player";
    const senderAvatar =
      currentUser?.avatar ||
      (currentUser?.name
        ? currentUser.name
            .trim()
            .split(/\s+/)
            .map((w) => w[0])
            .join("")
            .toUpperCase()
            .substring(0, 2)
        : "ME");
    const newMsg = {
      id: String(Date.now()),
      sender: senderName,
      avatar: senderAvatar,
      text,
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    setDmList((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              lastMessage: text,
              lastTime: "Just now",
              messages: [...(t.messages || []), newMsg],
            }
          : t
      )
    );
    api.sendDMMessage(threadId, text, senderName, senderAvatar).then((saved) => {
      if (saved && saved.id) {
        setDmList((prev) =>
          prev.map((t) =>
            t.id === threadId
              ? {
                  ...t,
                  messages: (t.messages || []).map((m) =>
                    m.id === newMsg.id ? { ...newMsg, ...saved } : m
                  ),
                }
              : t
          )
        );
      }
    });
  };

  const handleCloseGroupChat = () => {
    if (activeChatLobby) {
      const totalCount = activeChatLobby.chatMessages?.length || 0;
      setReadGroupChatCounts((prev) => {
        const next = { ...prev, [String(activeChatLobbyId)]: totalCount };
        if (currentUser?.handle) {
          localStorage.setItem(
            `findmate_read_group_chats_${currentUser.handle}`,
            JSON.stringify(next)
          );
        }
        return next;
      });
    }
    setActiveChatLobbyId(null);
  };

  return {
    dmList,
    setDmList,
    userDMList,
    deletedGroupChatIds,
    deletedDMThreadIds,
    readGroupChatCounts,
    setReadGroupChatCounts,
    activeChatLobbyId,
    setActiveChatLobbyId,
    activeChatLobby,
    activeDMThreadId,
    setActiveDMThreadId,
    activeDMThread,
    unreadDMCount,
    unreadGroupCount,
    totalUnreadMessages,
    openGroupChat,
    openDMThread,
    handleMessageHost,
    handleDeleteGroupChat,
    handleDeleteDM,
    handleSendGroupChatMessage,
    handleSendDMMessage,
    handleCloseGroupChat,
  };
}
