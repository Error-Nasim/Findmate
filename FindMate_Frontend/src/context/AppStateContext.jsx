import { createContext, useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";
import { useToast } from "./ToastContext.jsx";
import { api } from "../api/index.js";
import { dmThreads as initialDMThreads } from "../data/dmThreads.js";
import { initialUsers } from "../data/users.js";

import { useIsMobile } from "../hooks/useIsMobile.js";
import { useTheme } from "../hooks/useTheme.js";
import { useNotifications } from "../hooks/useNotifications.js";
import { useLobbies } from "../hooks/useLobbies.js";
import { useMessaging } from "../hooks/useMessaging.js";
import { useUsersAndAdmin } from "../hooks/useUsersAndAdmin.js";
import { useRealtimeSync } from "../hooks/useRealtimeSync.js";

const AppStateContext = createContext(null);

export function AppStateProvider({ children }) {
  const isMobile = useIsMobile();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const { isAuthed, user, login, logout, updateUser } = useAuth();
  const { showToast } = useToast();

  // Derived current user info
  const isNasim =
    user?.handle?.toLowerCase() === "error-nasim" ||
    user?.id === "u1" ||
    user?.email?.toLowerCase() === "nasim@findmate.local";

  const currentUserAvatar =
    user?.avatar && (isNasim || user.avatar !== "AN")
      ? user.avatar
      : user?.name
        ? user.name
            .trim()
            .split(/\s+/)
            .map((w) => w[0])
            .join("")
            .toUpperCase()
            .substring(0, 2)
        : user?.handle
          ? user.handle.substring(0, 2).toUpperCase()
          : "ME";

  const currentUser =
    isAuthed && user
      ? {
          id: user.id || "u1",
          name: user.name || "Member",
          handle: user.handle || user.username || "member",
          avatar: currentUserAvatar,
          role: user.role || "member",
          tags: user.tags || [],
          reliability: user.reliability ?? 98,
          teamUps: user.teamUps ?? 0,
          bio: user.bio || "",
          linkedAccounts: user.linkedAccounts || [],
          provider: user.provider || "",
          isBanned: user.isBanned,
        }
      : null;

  // UI Modal & Slide-in Panel State
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authView, setAuthView] = useState("signin");
  const [showNotifsDropdown, setShowNotifsDropdown] = useState(false);
  const [showCreateLobby, setShowCreateLobby] = useState(false);
  const [editingLobby, setEditingLobby] = useState(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportTarget, setReportTarget] = useState(null);
  const [applyingLobby, setApplyingLobby] = useState(null);
  const [reviewingApplicant, setReviewingApplicant] = useState(null);
  const [acceptedModalData, setAcceptedModalData] = useState(null);
  const [ratingLobby, setRatingLobby] = useState(null);
  const [activeApplicantsLobbyId, setActiveApplicantsLobbyId] = useState(null);
  const [activeApplicantsLobbyTitle, setActiveApplicantsLobbyTitle] = useState("");
  const [activeChatLobbyId, setActiveChatLobbyId] = useState(null);
  const [activeDMThreadId, setActiveDMThreadId] = useState("");

  // Shared cross-domain entity state
  const [dmList, setDmList] = useState(initialDMThreads);
  const [usersList, setUsersList] = useState(initialUsers);

  const openAuth = (view = "signin") => {
    setAuthView(view);
    setShowAuthModal(true);
  };

  // Domain Hooks
  const notificationsState = useNotifications({ currentUser, showToast });
  const { setNotifsList, markNotifRead } = notificationsState;

  const lobbiesState = useLobbies({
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
  });

  const {
    lobbiesList,
    setLobbiesList,
    setApplicantsList,
    computedAcceptedLobbyIds,
  } = lobbiesState;

  const messagingState = useMessaging({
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
  });

  const adminState = useUsersAndAdmin({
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
  });

  // Real-time background polling engine
  useRealtimeSync({
    currentUser,
    computedAcceptedLobbyIds,
    lobbiesList,
    setLobbiesList,
    setApplicantsList,
    setDmList,
    setNotifsList,
    setReadGroupChatCounts: messagingState.setReadGroupChatCounts,
    activeChatLobbyId,
    activeDMThreadId,
    deletedGroupChatIds: messagingState.deletedGroupChatIds,
    deletedDMThreadIds: messagingState.deletedDMThreadIds,
  });

  // Auth flow callbacks
  const handleLoginSuccess = (userData, token) => {
    login(userData, token);
    setShowAuthModal(false);
    navigate("/feed");
    showToast(`Welcome back, ${userData?.name || "Player"}!`);
    api.getLobbies().then((data) => setLobbiesList(Array.isArray(data) ? data : []));
    api.getApplicants().then((data) => setApplicantsList(Array.isArray(data) ? data : []));
    api.getUsers().then((data) => setUsersList(Array.isArray(data) ? data : []));
    if (userData?.handle) {
      api.getNotifications(userData.handle).then((data) => {
        const clean = (Array.isArray(data) ? data : []).filter(
          (n) => n.type !== "dm" && !n.text?.toLowerCase().includes("new message")
        );
        setNotifsList(clean);
      });
    }
    api.getDMThreads().then((data) => setDmList(Array.isArray(data) ? data : []));
  };

  const handleLogout = () => {
    logout();
    setNotifsList([]);
    navigate("/");
    showToast("You've been signed out.");
  };

  const openReviewApplicants = (id, title) => {
    setActiveApplicantsLobbyId(id);
    setActiveApplicantsLobbyTitle(title);
  };

  const value = {
    // Environment & Auth
    isMobile,
    theme,
    toggleTheme,
    isAuthed,
    currentUser,
    showToast,
    openAuth,
    handleLoginSuccess,
    handleLogout,

    // UI Modal & Panel Controls
    showAuthModal,
    setShowAuthModal,
    authView,
    setAuthView,
    showNotifsDropdown,
    setShowNotifsDropdown,
    showCreateLobby,
    setShowCreateLobby,
    editingLobby,
    setEditingLobby,
    showReportModal,
    setShowReportModal,
    reportTarget,
    setReportTarget,
    applyingLobby,
    setApplyingLobby,
    reviewingApplicant,
    setReviewingApplicant,
    acceptedModalData,
    setAcceptedModalData,
    ratingLobby,
    setRatingLobby,
    activeApplicantsLobbyId,
    setActiveApplicantsLobbyId,
    activeApplicantsLobbyTitle,
    setActiveApplicantsLobbyTitle,
    openReviewApplicants,

    // Domain States & Handlers
    ...notificationsState,
    ...lobbiesState,
    ...messagingState,
    ...adminState,
  };

  return (
    <AppStateContext.Provider value={value}>
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error("useAppState must be used within an AppStateProvider");
  }
  return ctx;
}
