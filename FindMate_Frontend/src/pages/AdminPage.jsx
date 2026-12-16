// AdminPage — Platform Control Center for FindMate
// Composes modular admin tabs, sidebar navigation, unlock gate, and inspector modals

import { useState, useMemo } from "react";
import { useAppState } from "../context/AppStateContext.jsx";
import Button from "../components/ui/Button.jsx";
import AdminUnlockGate from "../components/admin/AdminUnlockGate.jsx";
import AdminSidebar from "../components/admin/AdminSidebar.jsx";
import OverviewTab from "../components/admin/OverviewTab.jsx";
import ModerationTab from "../components/admin/ModerationTab.jsx";
import UsersTab from "../components/admin/UsersTab.jsx";
import LobbiesTab from "../components/admin/LobbiesTab.jsx";
import TagsTab from "../components/admin/TagsTab.jsx";
import AnnouncementsTab from "../components/admin/AnnouncementsTab.jsx";
import AuditLogTab from "../components/admin/AuditLogTab.jsx";
import AdminModals from "../components/admin/AdminModals.jsx";

const CATEGORY_COLORS = {
  Gaming: "#0856C8",
  Coding: "#10B981",
  Sports: "#F59E0B",
  Study: "#0F5C66",
  Fitness: "#06B6D4",
  Music: "#EC4899",
  General: "#64748B",
};

export default function AdminPage(props = {}) {
  const appState = useAppState();
  const toast = props.toast ?? appState.showToast;
  const currentUser = props.currentUser ?? appState.currentUser ?? null;
  const users = props.users ?? appState.usersList ?? [];
  const lobbies = props.lobbies ?? appState.lobbiesList ?? [];
  const reports = props.reports ?? appState.reportsList ?? [];
  const tags = props.tags ?? appState.platformTags ?? [];
  const auditLogs = props.auditLogs ?? appState.auditLogs ?? [];
  const announcements = props.announcements ?? appState.announcements ?? [];
  const onResolveReport = props.onResolveReport ?? appState.handleResolveReport;
  const onDismissReport = props.onDismissReport ?? appState.handleDismissReport;
  const onDeleteLobby = props.onDeleteLobby ?? appState.handleAdminDeleteLobby;
  const onForceCompleteLobby =
    props.onForceCompleteLobby ?? appState.handleAdminForceCompleteLobby;
  const onTogglePinLobby =
    props.onTogglePinLobby ?? appState.handleAdminTogglePinLobby;
  const onBanUser = props.onBanUser ?? appState.handleAdminBanUser;
  const onUnbanUser = props.onUnbanUser ?? appState.handleAdminUnbanUser;
  const onUpdateUserRole =
    props.onUpdateUserRole ?? appState.handleAdminUpdateUserRole;
  const onUpdateUserReliability =
    props.onUpdateUserReliability ?? appState.handleAdminUpdateUserReliability;
  const onAddTag = props.onAddTag ?? appState.handleAddPlatformTag;
  const onRemoveTag = props.onRemoveTag ?? appState.handleRemovePlatformTag;
  const onCreateAnnouncement =
    props.onCreateAnnouncement ?? appState.handleCreateAnnouncement;
  const onDeleteAnnouncement =
    props.onDeleteAnnouncement ?? appState.handleDeleteAnnouncement;
  const onDeleteUser = props.onDeleteUser ?? appState.handleAdminDeleteUser;

  const showToast =
    typeof toast === "function" ? toast : (msg) => console.log(msg);

  // Superadmin & Admin clearance verification
  const [sessionUnlocked, setSessionUnlocked] = useState(() => {
    return sessionStorage.getItem("findmate_admin_unlocked") === "true";
  });
  const sessionUser = (
    sessionStorage.getItem("findmate_admin_username") || ""
  ).toLowerCase();

  const isNasim = Boolean(
    (currentUser &&
      ((currentUser.handle &&
        currentUser.handle.replace(/^@/, "").toLowerCase() === "error-nasim") ||
        currentUser.id === "u1" ||
        (currentUser.email &&
          currentUser.email.toLowerCase() === "nasim@findmate.local"))) ||
      (!currentUser && sessionUser === "error-nasim")
  );

  const isSuperAdmin = Boolean(
    isNasim ||
      (currentUser && currentUser.role === "superadmin") ||
      (!currentUser &&
        sessionUser &&
        users.find(
          (u) => u.handle?.toLowerCase().replace(/^@/, "") === sessionUser
        )?.role === "superadmin")
  );

  const hasAdminAccess =
    isNasim ||
    isSuperAdmin ||
    (currentUser && currentUser.role === "admin") ||
    sessionUnlocked;

  const [activeTab, setActiveTab] = useState("overview");
  const [reportFilter, setReportFilter] = useState("all");

  // Inspector & Confirmation Modals
  const [inspectingUser, setInspectingUser] = useState(null);
  const [inspectingLobby, setInspectingLobby] = useState(null);
  const [confirmModalData, setConfirmModalData] = useState(null);

  const metrics = useMemo(() => {
    const totalUsers = users.length;
    const bannedUsers = users.filter((u) => u.isBanned).length;
    const adminUsers = users.filter((u) => u.role === "admin").length;
    const activeUsers = totalUsers - bannedUsers;

    const totalLobbies = lobbies.length;
    const openLobbies = lobbies.filter((l) => l.status === "Open").length;
    const completedLobbies = lobbies.filter(
      (l) => l.status === "Completed"
    ).length;

    const totalRoomsJoined = users.reduce(
      (sum, u) => sum + (u.roomsJoined || 0),
      0
    );
    const totalRoomsCompleted = users.reduce(
      (sum, u) => sum + (u.roomsCompleted || 0),
      0
    );
    const completionRate =
      totalRoomsJoined > 0
        ? Math.round((totalRoomsCompleted / totalRoomsJoined) * 100)
        : 92;

    const pendingReports = reports.filter(
      (r) => r.status === "pending" || !r.status
    ).length;
    const resolvedReports = reports.filter(
      (r) => r.status === "resolved"
    ).length;

    const avgReliability =
      totalUsers > 0
        ? (
            users.reduce((sum, u) => sum + (u.reliability || 95), 0) /
            totalUsers
          ).toFixed(1)
        : "96.4";

    return {
      totalUsers,
      activeUsers,
      bannedUsers,
      adminUsers,
      totalLobbies,
      openLobbies,
      completedLobbies,
      totalRoomsJoined,
      totalRoomsCompleted,
      completionRate,
      pendingReports,
      resolvedReports,
      avgReliability,
    };
  }, [users, lobbies, reports]);

  const navItems = [
    { id: "overview", label: "Overview", icon: "📊" },
    {
      id: "moderation",
      label: "Moderation Queue",
      icon: "🛡️",
      badge: metrics.pendingReports > 0 ? metrics.pendingReports : null,
      badgeColor: "#EF4444",
    },
    {
      id: "users",
      label: "User Directory",
      icon: "👥",
      badge: metrics.totalUsers,
    },
    {
      id: "lobbies",
      label: "Lobbies & Squads",
      icon: "🎮",
      badge: metrics.openLobbies,
    },
    { id: "tags", label: "Tags & Taxonomy", icon: "🏷️", badge: tags.length },
    {
      id: "announcements",
      label: "Broadcasts",
      icon: "📢",
      badge: announcements.length,
    },
    { id: "audit", label: "Audit Log", icon: "📜" },
  ];

  if (!hasAdminAccess) {
    return (
      <AdminUnlockGate
        users={users}
        onUnlockSuccess={() => {
          setSessionUnlocked(true);
          showToast("Admin portal unlocked successfully.");
        }}
      />
    );
  }

  const openPendingModerationQueue = () => {
    setActiveTab("moderation");
    setReportFilter("pending");
  };

  return (
    <div
      style={{
        maxWidth: 1640,
        width: "100%",
        margin: "0 auto",
        padding: "24px 20px 80px",
        fontFamily: "var(--font-inter)",
      }}
    >
      <div
        className="admin-layout"
        style={{
          display: "flex",
          gap: 28,
          alignItems: "flex-start",
        }}
      >
        <AdminSidebar
          navItems={navItems}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          currentUser={currentUser}
        />

        <main style={{ flex: 1, minWidth: 0 }}>
          {/* Main Content Header */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              flexWrap: "wrap",
              gap: 16,
              marginBottom: 24,
              paddingBottom: 18,
              borderBottom: "1px solid var(--border-subtle)",
            }}
          >
            <div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  marginBottom: 4,
                }}
              >
                <h1
                  style={{
                    margin: 0,
                    fontSize: 24,
                    fontWeight: 900,
                    color: "var(--text-primary)",
                    letterSpacing: "-0.02em",
                  }}
                >
                  {navItems.find((n) => n.id === activeTab)?.label ||
                    "Admin Console"}
                </h1>
                <span
                  style={{
                    padding: "3px 10px",
                    background: "rgba(239, 68, 68, 0.12)",
                    color: "#EF4444",
                    border: "1px solid rgba(239, 68, 68, 0.25)",
                    borderRadius: 20,
                    fontSize: 11,
                    fontWeight: 800,
                    letterSpacing: "0.06em",
                  }}
                >
                  REST v1 • ROOT ADMIN
                </span>
              </div>
              <p style={{ margin: 0, fontSize: 13, color: "var(--text-muted)" }}>
                Logged in as <strong>{currentUser?.name || "Admin"}</strong> (@
                {currentUser?.handle || "admin"}) • Central management and
                oversight
              </p>
            </div>

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              {metrics.pendingReports > 0 && activeTab !== "moderation" && (
                <button
                  onClick={openPendingModerationQueue}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "8px 14px",
                    background: "rgba(239, 68, 68, 0.15)",
                    border: "1px solid #EF4444",
                    borderRadius: 10,
                    color: "#EF4444",
                    fontWeight: 700,
                    fontSize: 12,
                    cursor: "pointer",
                  }}
                >
                  <span>🚨</span>
                  <span>{metrics.pendingReports} Reports Waiting</span>
                </button>
              )}

              <Button
                v="line"
                sm
                onClick={() => setActiveTab("announcements")}
              >
                📢 Broadcast
              </Button>

              <Button v="ghost" sm onClick={() => setActiveTab("audit")}>
                📜 Audit Logs
              </Button>
            </div>
          </div>

          {activeTab === "overview" && (
            <OverviewTab
              metrics={metrics}
              lobbies={lobbies}
              auditLogs={auditLogs}
              categoryColors={CATEGORY_COLORS}
              onInspectModerationQueue={openPendingModerationQueue}
              onViewAuditLogs={() => setActiveTab("audit")}
            />
          )}

          {activeTab === "moderation" && (
            <ModerationTab
              reports={reports}
              lobbies={lobbies}
              users={users}
              reportFilter={reportFilter}
              setReportFilter={setReportFilter}
              onResolveReport={onResolveReport}
              onDismissReport={onDismissReport}
              onDeleteLobby={onDeleteLobby}
              onBanUser={onBanUser}
              setInspectingLobby={setInspectingLobby}
              setInspectingUser={setInspectingUser}
              setConfirmModalData={setConfirmModalData}
              showToast={showToast}
            />
          )}

          {activeTab === "users" && (
            <UsersTab
              users={users}
              isSuperAdmin={isSuperAdmin}
              onUpdateUserReliability={onUpdateUserReliability}
              onUpdateUserRole={onUpdateUserRole}
              onUnbanUser={onUnbanUser}
              onBanUser={onBanUser}
              onDeleteUser={onDeleteUser}
              setInspectingUser={setInspectingUser}
              setConfirmModalData={setConfirmModalData}
              showToast={showToast}
            />
          )}

          {activeTab === "lobbies" && (
            <LobbiesTab
              lobbies={lobbies}
              categoryColors={CATEGORY_COLORS}
              onTogglePinLobby={onTogglePinLobby}
              onForceCompleteLobby={onForceCompleteLobby}
              onDeleteLobby={onDeleteLobby}
              setInspectingLobby={setInspectingLobby}
              setConfirmModalData={setConfirmModalData}
            />
          )}

          {activeTab === "tags" && (
            <TagsTab
              tags={tags}
              lobbies={lobbies}
              users={users}
              onAddTag={onAddTag}
              onRemoveTag={onRemoveTag}
              setConfirmModalData={setConfirmModalData}
              showToast={showToast}
            />
          )}

          {activeTab === "announcements" && (
            <AnnouncementsTab
              announcements={announcements}
              onCreateAnnouncement={onCreateAnnouncement}
              onDeleteAnnouncement={onDeleteAnnouncement}
              showToast={showToast}
            />
          )}

          {activeTab === "audit" && (
            <AuditLogTab auditLogs={auditLogs} showToast={showToast} />
          )}
        </main>
      </div>

      <AdminModals
        inspectingUser={inspectingUser}
        setInspectingUser={setInspectingUser}
        inspectingLobby={inspectingLobby}
        setInspectingLobby={setInspectingLobby}
        confirmModalData={confirmModalData}
        setConfirmModalData={setConfirmModalData}
        onBanUser={onBanUser}
        onUnbanUser={onUnbanUser}
        onDeleteUser={onDeleteUser}
        onDeleteLobby={onDeleteLobby}
      />
    </div>
  );
}
