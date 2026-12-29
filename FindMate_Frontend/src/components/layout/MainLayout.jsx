import { useLocation } from "react-router-dom";
import { useAppState } from "../../context/AppStateContext.jsx";
import Navbar from "./Navbar.jsx";
import BottomNav from "./BottomNav.jsx";
import GlobalBanners from "./GlobalBanners.jsx";
import GlobalOverlays from "./GlobalOverlays.jsx";

export default function MainLayout({ children }) {
  const location = useLocation();
  const {
    isMobile,
    isAuthed,
    theme,
    toggleTheme,
    unreadNotifCount,
    totalUnreadMessages,
    openAuth,
    setShowNotifsDropdown,
  } = useAppState();

  const isAdminRoute = location.pathname.startsWith("/admin");

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "transparent",
        color: "var(--text-primary)",
        fontFamily: "var(--font-sans)",
        paddingBottom:
          isMobile && !isAdminRoute && (isAuthed || location.pathname !== "/")
            ? 68
            : 0,
        transition: "background-color 0.2s ease, color 0.2s ease",
      }}
    >
      <GlobalBanners />

      <Navbar
        isAuthed={isAuthed}
        notifCount={unreadNotifCount}
        dmUnread={totalUnreadMessages}
        onAuth={() => openAuth("signin")}
        onToggleNotifs={() => setShowNotifsDropdown((prev) => !prev)}
        isMobile={isMobile}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      {children}

      {isMobile && !isAdminRoute && (
        <BottomNav
          dmUnread={totalUnreadMessages}
          isAuthed={isAuthed}
          onAuth={() => openAuth("signin")}
        />
      )}

      <GlobalOverlays />
    </div>
  );
}
