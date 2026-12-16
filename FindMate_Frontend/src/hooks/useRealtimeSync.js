import { useEffect, useRef } from "react";
import { api } from "../api/index.js";

// Real-Time Reactive Polling Engine
// Keeps active DM, active Lobby Group Chat, notifications, unread counters, lobbies & applicants in sync
export function useRealtimeSync({
  currentUser,
  computedAcceptedLobbyIds,
  lobbiesList,
  setLobbiesList,
  setApplicantsList,
  setDmList,
  setNotifsList,
  setReadGroupChatCounts,
  activeChatLobbyId,
  activeDMThreadId,
  deletedGroupChatIds,
  deletedDMThreadIds,
}) {
  const currentUserRef = useRef(currentUser);
  currentUserRef.current = currentUser;
  const computedAcceptedLobbyIdsRef = useRef(computedAcceptedLobbyIds);
  computedAcceptedLobbyIdsRef.current = computedAcceptedLobbyIds;
  const lobbiesListRef = useRef(lobbiesList);
  lobbiesListRef.current = lobbiesList;
  const activeChatLobbyIdRef = useRef(activeChatLobbyId);
  activeChatLobbyIdRef.current = activeChatLobbyId;
  const activeDMThreadIdRef = useRef(activeDMThreadId);
  activeDMThreadIdRef.current = activeDMThreadId;
  const deletedGroupChatIdsRef = useRef(deletedGroupChatIds);
  deletedGroupChatIdsRef.current = deletedGroupChatIds;
  const deletedDMThreadIdsRef = useRef(deletedDMThreadIds);
  deletedDMThreadIdsRef.current = deletedDMThreadIds;

  useEffect(() => {
    // 1. High-frequency sync (every 1.5s) for open active conversations (Chat & DM)
    const fastInterval = setInterval(() => {
      const curChatId = activeChatLobbyIdRef.current;
      if (curChatId) {
        api
          .getChatMessages(curChatId)
          .then((newMsgs) => {
            if (!Array.isArray(newMsgs)) return;
            setLobbiesList((prev) =>
              prev.map((l) => {
                if (String(l.id) === String(curChatId)) {
                  const currentMsgs = l.chatMessages || [];
                  if (
                    currentMsgs.length !== newMsgs.length ||
                    (newMsgs.length > 0 &&
                      newMsgs[newMsgs.length - 1].id !==
                        currentMsgs[currentMsgs.length - 1]?.id)
                  ) {
                    return { ...l, chatMessages: newMsgs };
                  }
                }
                return l;
              })
            );
            setReadGroupChatCounts((prev) => {
              if (prev[String(curChatId)] === newMsgs.length) return prev;
              const next = { ...prev, [String(curChatId)]: newMsgs.length };
              const u = currentUserRef.current;
              if (u?.handle) {
                localStorage.setItem(
                  `findmate_read_group_chats_${u.handle}`,
                  JSON.stringify(next)
                );
              }
              return next;
            });
          })
          .catch(() => {});
      }

      const curDMId = activeDMThreadIdRef.current;
      if (curDMId) {
        api
          .getDMMessages(curDMId)
          .then((newMsgs) => {
            if (!Array.isArray(newMsgs)) return;
            setDmList((prev) =>
              prev.map((t) => {
                if (t.id === curDMId) {
                  const currentMsgs = t.messages || [];
                  if (
                    currentMsgs.length !== newMsgs.length ||
                    (newMsgs.length > 0 &&
                      newMsgs[newMsgs.length - 1].id !==
                        currentMsgs[currentMsgs.length - 1]?.id)
                  ) {
                    return { ...t, messages: newMsgs, unread: 0 };
                  }
                }
                return t;
              })
            );
          })
          .catch(() => {});
      }
    }, 1500);

    // 2. Medium-frequency sync (every 3s) for global state
    const normalInterval = setInterval(() => {
      const user = currentUserRef.current;

      if (user?.handle) {
        api
          .getNotifications(user.handle)
          .then((freshNotifs) => {
            if (!Array.isArray(freshNotifs)) return;
            const clean = freshNotifs.filter(
              (n) =>
                n.type !== "dm" && !n.text?.toLowerCase().includes("new message")
            );
            setNotifsList((prev) => {
              if (
                prev.length !== clean.length ||
                (clean.length > 0 && clean[0].id !== prev[0]?.id) ||
                prev.some((p, i) => p.unread !== clean[i]?.unread)
              ) {
                return clean;
              }
              return prev;
            });
          })
          .catch(() => {});
      } else {
        setNotifsList([]);
      }

      api
        .getDMThreads()
        .then((freshThreads) => {
          if (!Array.isArray(freshThreads)) return;
          const filteredFresh = freshThreads.filter(
            (ft) => !deletedDMThreadIdsRef.current.has(String(ft.id))
          );
          setDmList((prev) => {
            let changed = false;
            const merged = filteredFresh.map((ft) => {
              const existing = prev.find((t) => t.id === ft.id);
              if (!existing) {
                changed = true;
                return ft;
              }
              if (
                existing.lastMessage !== ft.lastMessage ||
                existing.unread !== ft.unread ||
                (ft.messages && ft.messages.length > (existing.messages?.length || 0))
              ) {
                changed = true;
                return {
                  ...existing,
                  ...ft,
                  messages: ft.messages || existing.messages || [],
                };
              }
              return existing;
            });
            return changed || merged.length !== prev.length ? merged : prev;
          });
        })
        .catch(() => {});

      if (user) {
        const myH = (user.handle || "").replace(/^@/, "").toLowerCase();
        const myN = (user.name || "").toLowerCase();
        const acceptedIds = computedAcceptedLobbyIdsRef.current;
        const allLobbies = lobbiesListRef.current;

        const myLobbies = allLobbies.filter((l) => {
          const strId = String(l.id);
          if (deletedGroupChatIdsRef.current.has(strId)) return false;

          const isHost =
            (myH && l.handle?.toLowerCase() === myH) ||
            (myN && l.host?.toLowerCase() === myN);
          const isAccepted = acceptedIds.has(strId) || acceptedIds.has(l.id);
          return isHost || isAccepted;
        });

        myLobbies.forEach((lobby) => {
          if (String(lobby.id) === String(activeChatLobbyIdRef.current)) return;

          api
            .getChatMessages(lobby.id)
            .then((freshMsgs) => {
              if (!Array.isArray(freshMsgs)) return;
              setLobbiesList((prev) =>
                prev.map((l) => {
                  if (String(l.id) === String(lobby.id)) {
                    const curMsgs = l.chatMessages || [];
                    if (
                      curMsgs.length !== freshMsgs.length ||
                      (freshMsgs.length > 0 &&
                        freshMsgs[freshMsgs.length - 1].id !==
                          curMsgs[curMsgs.length - 1]?.id)
                    ) {
                      return { ...l, chatMessages: freshMsgs };
                    }
                  }
                  return l;
                })
              );
            })
            .catch(() => {});
        });
      }

      api
        .getLobbies()
        .then((freshLobbies) => {
          if (!Array.isArray(freshLobbies)) return;
          setLobbiesList((prev) => {
            const merged = freshLobbies.map((fl) => {
              const cur = prev.find((l) => String(l.id) === String(fl.id));
              return cur ? { ...fl, chatMessages: cur.chatMessages || [] } : fl;
            });
            const hasDiff =
              merged.length !== prev.length ||
              merged.some((m, idx) => {
                const p = prev[idx];
                return (
                  !p ||
                  String(p.id) !== String(m.id) ||
                  p.joined !== m.joined ||
                  p.status !== m.status ||
                  p.pending !== m.pending
                );
              });
            return hasDiff ? merged : prev;
          });
        })
        .catch(() => {});

      api
        .getApplicants()
        .then((freshApps) => {
          if (!Array.isArray(freshApps)) return;
          setApplicantsList((prev) => {
            if (
              prev.length !== freshApps.length ||
              freshApps.some((fa, idx) => fa.status !== prev[idx]?.status)
            ) {
              return freshApps;
            }
            return prev;
          });
        })
        .catch(() => {});
    }, 3000);

    return () => {
      clearInterval(fastInterval);
      clearInterval(normalInterval);
    };
  }, [
    setLobbiesList,
    setApplicantsList,
    setDmList,
    setNotifsList,
    setReadGroupChatCounts,
  ]);
}
