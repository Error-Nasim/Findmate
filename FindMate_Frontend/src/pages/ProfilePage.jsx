// ProfilePage — Full user profile view for self and other platform users
// Composes modular profile sections: header/editor, stats grid, lobbies, reviews, and OAuth accounts

import { useState, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAppState } from "../context/AppStateContext.jsx";
import Button from "../components/ui/Button.jsx";
import { calculateUserRating, findUserByQuery } from "../data/users.js";
import ProfileHeaderCard from "../components/profile/ProfileHeaderCard.jsx";
import ProfileStatsGrid from "../components/profile/ProfileStatsGrid.jsx";
import ProfileLobbiesSection from "../components/profile/ProfileLobbiesSection.jsx";
import ProfileReviewsSection from "../components/profile/ProfileReviewsSection.jsx";
import LinkedAccountsSection from "../components/profile/LinkedAccountsSection.jsx";

export default function ProfilePage(props = {}) {
  const { handle: routeHandle } = useParams();
  const navigate = useNavigate();
  const appState = useAppState();

  const currentUser = props.currentUser ?? appState.currentUser;
  const usersList = props.usersList ?? appState.usersList ?? [];
  const lobbies = props.lobbies ?? appState.lobbiesList ?? [];
  const onRateUser = props.onRateUser ?? appState.handleRateUser;
  const onOpenDM = props.onOpenDM ?? appState.openDMThread;
  const onSelectLobby =
    props.onSelectLobby ?? ((lobby) => navigate(`/lobby/${lobby.id}`));
  const isAuthed = props.isAuthed ?? appState.isAuthed ?? false;
  const onReport =
    props.onReport ??
    ((target) =>
      appState.handleOpenReport(
        target || {
          type: "user",
          id: currentUser?.handle,
          name: currentUser?.name,
        }
      ));
  const onAuth = props.onAuth ?? (() => appState.openAuth("signin"));
  const onLogout = props.onLogout ?? appState.handleLogout;
  const onUpdateProfile = props.onUpdateProfile ?? appState.handleUpdateProfile;
  const toast = props.toast ?? appState.showToast;
  const mobile = props.mobile ?? appState.isMobile ?? false;

  const [showRatingModal, setShowRatingModal] = useState(false);

  const myUser = useMemo(() => {
    return (
      currentUser ||
      findUserByQuery(usersList, "Error-nasim") || {
        id: "u1",
        name: "Abu Nasim",
        handle: "Error-nasim",
        avatar: "AN",
        bio: "Student developer & competitive gamer. Building stuff by day, climbing ranks by night. CSE 416 @ Stony Brook.",
        tags: [
          "#gaming",
          "#valorant",
          "#coding",
          "#ranked",
          "#competitive",
          "#fps",
        ],
        memberSince: "Jan 2026",
        roomsJoined: 24,
        roomsCompleted: 22,
        reliability: 96,
        linkedAccounts: [
          { id: "google", label: "Google", connected: true },
          { id: "discord", label: "Discord", connected: false },
          { id: "facebook", label: "Facebook", connected: false },
        ],
        ratings: [],
      }
    );
  }, [currentUser, usersList]);

  const isViewingSpecificHandle = Boolean(routeHandle);
  const targetUserFromList = routeHandle
    ? findUserByQuery(usersList, routeHandle)
    : null;

  const isSelf =
    !isViewingSpecificHandle ||
    (targetUserFromList &&
      targetUserFromList.handle.toLowerCase() === myUser.handle.toLowerCase()) ||
    (routeHandle &&
      routeHandle.replace(/^@/, "").toLowerCase() ===
        myUser?.handle?.replace(/^@/, "").toLowerCase());

  const displayedUser = isSelf
    ? myUser
    : targetUserFromList || {
        id: `guest-${routeHandle}`,
        name: routeHandle.replace(/^@/, ""),
        handle: routeHandle.replace(/^@/, ""),
        avatar: routeHandle.slice(0, 2).toUpperCase(),
        bio: "FindMate community member ready to squad up and collaborate.",
        tags: ["#community", "#lfg", "#teamup"],
        memberSince: "2026",
        roomsJoined: 6,
        roomsCompleted: 5,
        reliability: 92,
        linkedAccounts: [
          { id: "google", label: "Google", connected: false },
          { id: "discord", label: "Discord", connected: true },
          { id: "facebook", label: "Facebook", connected: false },
        ],
        ratings: [],
      };

  const ratingData = useMemo(
    () => calculateUserRating(displayedUser.ratings || []),
    [displayedUser.ratings]
  );

  const runningLobbies = useMemo(() => {
    return (lobbies || []).filter(
      (l) =>
        (l.handle?.toLowerCase() === displayedUser.handle?.toLowerCase() ||
          l.host?.toLowerCase() === displayedUser.name?.toLowerCase()) &&
        l.status !== "Closed" &&
        l.status !== "Completed"
    );
  }, [lobbies, displayedUser]);

  const pastLobbies = useMemo(() => {
    return (lobbies || []).filter(
      (l) =>
        (l.handle?.toLowerCase() === displayedUser.handle?.toLowerCase() ||
          l.host?.toLowerCase() === displayedUser.name?.toLowerCase()) &&
        (l.status === "Closed" || l.status === "Completed")
    );
  }, [lobbies, displayedUser]);

  const canAccessAdmin =
    displayedUser.role === "admin" ||
    displayedUser.role === "superadmin" ||
    displayedUser.handle?.toLowerCase().replace(/^@/, "") === "error-nasim";

  return (
    <div
      style={{
        maxWidth: 840,
        margin: "0 auto",
        padding: mobile ? "16px 14px 80px" : "32px 24px 80px",
      }}
    >
      {!isSelf && (
        <button
          onClick={() => navigate(-1)}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            background: "none",
            border: "none",
            color: "var(--text-muted)",
            fontSize: 14,
            fontWeight: 700,
            cursor: "pointer",
            padding: "0 0 16px 0",
            fontFamily: "var(--font-inter)",
            transition: "color 0.15s ease",
          }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.color = "var(--primary-text)")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.color = "var(--text-muted)")
          }
        >
          ← Back to Lobbies
        </button>
      )}

      {/* ── Main Profile Card ── */}
      <div
        style={{
          background: "var(--bg-canvas)",
          border: "1.5px solid var(--border-ink)",
          borderRadius: 8,
          overflow: "hidden",
          boxShadow: "var(--card-shadow)",
          marginBottom: 24,
        }}
      >
        {/* Admit-One Pass Header Strip */}
        <div
          style={{
            height: 112,
            background: isSelf ? "var(--primary)" : "var(--bg-surface-alt)",
            borderBottom: "1.5px dashed var(--border-ink)",
            position: "relative",
          }}
        >
          {!isSelf && (
            <div
              style={{
                position: "absolute",
                top: 14,
                right: 18,
                background: "rgba(15,23,42,0.6)",
                backdropFilter: "blur(8px)",
                color: "#fff",
                fontSize: 11,
                fontWeight: 700,
                padding: "4px 10px",
                borderRadius: 20,
                letterSpacing: "0.04em",
              }}
            >
              PUBLIC PROFILE
            </div>
          )}
        </div>

        <div style={{ padding: "0 32px 32px" }}>
          <ProfileHeaderCard
            displayedUser={displayedUser}
            usersList={usersList}
            ratingData={ratingData}
            isSelf={isSelf}
            isAuthed={isAuthed}
            mobile={mobile}
            onAuth={onAuth}
            onOpenDM={onOpenDM}
            onReport={onReport}
            onUpdateProfile={onUpdateProfile}
            onOpenRateModal={() => setShowRatingModal(true)}
            toast={toast}
          />

          <ProfileStatsGrid
            displayedUser={displayedUser}
            runningLobbies={runningLobbies}
            ratingData={ratingData}
            mobile={mobile}
          />

          <ProfileLobbiesSection
            runningLobbies={runningLobbies}
            pastLobbies={pastLobbies}
            displayedUser={displayedUser}
            isSelf={isSelf}
            onSelectLobby={onSelectLobby}
          />

          <ProfileReviewsSection
            displayedUser={displayedUser}
            myUser={myUser}
            ratingData={ratingData}
            isSelf={isSelf}
            mobile={mobile}
            showRatingModal={showRatingModal}
            setShowRatingModal={setShowRatingModal}
            onRateUser={onRateUser}
            toast={toast}
          />

          <LinkedAccountsSection
            displayedUser={displayedUser}
            isSelf={isSelf}
            onUpdateProfile={onUpdateProfile}
            toast={toast}
          />

          {/* ── Footer Action Row ── */}
          <div
            style={{
              display: "flex",
              gap: 12,
              alignItems: "center",
              flexWrap: "wrap",
            }}
          >
            {isSelf ? (
              <>
                {canAccessAdmin && (
                  <Link
                    to="/admin"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      padding: "7px 16px",
                      borderRadius: 10,
                      background: "var(--primary-light)",
                      border: "1px solid var(--primary-border)",
                      color: "var(--primary-text)",
                      fontSize: 13,
                      fontWeight: 700,
                      textDecoration: "none",
                      fontFamily: "var(--font-inter)",
                      transition: "opacity 0.15s ease",
                    }}
                  >
                    🛡️ Admin Panel
                  </Link>
                )}
                {isAuthed && (
                  <button
                    onClick={onLogout}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      padding: "7px 16px",
                      borderRadius: 10,
                      background: "var(--bg-surface)",
                      border: "1px solid var(--border-subtle)",
                      color: "var(--text-muted)",
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: "pointer",
                      fontFamily: "var(--font-inter)",
                    }}
                  >
                    → Sign Out
                  </button>
                )}
              </>
            ) : (
              <>
                <Button v="line" sm onClick={() => navigate("/feed")}>
                  ← Explore More Lobbies
                </Button>
                <Button
                  v="primary"
                  sm
                  onClick={() => {
                    if (!isAuthed && onAuth) {
                      onAuth();
                      return;
                    }
                    if (onOpenDM) {
                      onOpenDM(displayedUser);
                    } else {
                      navigate("/messages");
                    }
                  }}
                >
                  💬 Chat with @{displayedUser.handle}
                </Button>
                <Button v="bad" sm onClick={onReport}>
                  🚩 Report User
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
