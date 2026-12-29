import { useNavigate } from "react-router-dom";
import { useAppState } from "../../context/AppStateContext.jsx";

// Modals
import AuthModal from "../modals/AuthModal.jsx";
import CreateLobbyModal from "../modals/CreateLobbyModal.jsx";
import ApplicantModal from "../modals/ApplicantModal.jsx";
import AcceptedModal from "../modals/AcceptedModal.jsx";
import ReportModal from "../modals/ReportModal.jsx";
import ApplyModal from "../modals/ApplyModal.jsx";
import PostLobbyRatingModal from "../modals/PostLobbyRatingModal.jsx";

// Slide-in Panels
import ApplicantsPanel from "../panels/ApplicantsPanel.jsx";
import LobbyChatPanel from "../panels/LobbyChatPanel.jsx";
import DMPanel from "../panels/DMPanel.jsx";
import NotificationsPanel from "../panels/NotificationsPanel.jsx";

export default function GlobalOverlays() {
  const navigate = useNavigate();
  const {
    currentUser,
    showToast,
    lobbiesList,
    applicantsList,
    usersList,
    platformTags,

    // Notifications
    showNotifsDropdown,
    setShowNotifsDropdown,
    userNotifsList,
    markNotifRead,
    markAllNotifsRead,
    deleteNotif,
    clearAllNotifs,
    handleNotifClickApply,

    // Auth Modal
    showAuthModal,
    setShowAuthModal,
    authView,
    setAuthView,
    handleLoginSuccess,

    // Lobby Modals
    showCreateLobby,
    setShowCreateLobby,
    editingLobby,
    setEditingLobby,
    handleCreateLobby,
    handleSaveEditLobby,
    applyingLobby,
    setApplyingLobby,
    handleConfirmApply,

    // Report Modal
    showReportModal,
    setShowReportModal,
    reportTarget,
    setReportTarget,
    handleSubmitReport,

    // Applicant Review & Accepted Modals
    reviewingApplicant,
    setReviewingApplicant,
    handleAcceptApplicant,
    handleDeclineApplicant,
    acceptedModalData,
    setAcceptedModalData,

    // Post-Lobby Rating Modal
    ratingLobby,
    setRatingLobby,
    handleRateUser,

    // Slide-in Panels
    activeApplicantsLobbyId,
    setActiveApplicantsLobbyId,
    activeApplicantsLobbyTitle,
    handleRemoveMember,
    activeChatLobbyId,
    activeChatLobby,
    openGroupChat,
    handleCloseGroupChat,
    handleDeleteGroupChat,
    handleCompleteLobby,
    handleSendGroupChatMessage,
    activeDMThreadId,
    setActiveDMThreadId,
    activeDMThread,
    openDMThread,
    handleSendDMMessage,
    handleDeleteDM,
  } = useAppState();

  return (
    <>
      {/* ── Notification Dropdown Backdrop & Panel ── */}
      {showNotifsDropdown && (
        <>
          <div
            style={{ position: "fixed", inset: 0, zIndex: 999 }}
            onClick={() => setShowNotifsDropdown(false)}
          />
          <NotificationsPanel
            notifs={userNotifsList}
            onClose={() => setShowNotifsDropdown(false)}
            onClickApply={(appId, nId) => {
              handleNotifClickApply(appId, nId);
              setShowNotifsDropdown(false);
            }}
            onClickLobby={(lobbyId, nId) => {
              if (nId) markNotifRead(nId);
              setShowNotifsDropdown(false);
              const lobby = lobbiesList.find(
                (l) => String(l.id) === String(lobbyId)
              );
              if (lobby) {
                openGroupChat(lobbyId);
              }
            }}
            onClickProfile={() => {
              setShowNotifsDropdown(false);
              navigate("/profile");
            }}
            onMarkRead={markNotifRead}
            onMarkAll={markAllNotifsRead}
            onDelete={deleteNotif}
            onClearAll={clearAllNotifs}
          />
        </>
      )}

      {/* ── Modals ── */}
      {showAuthModal && (
        <AuthModal
          view={authView}
          setView={setAuthView}
          onClose={() => setShowAuthModal(false)}
          onSuccess={handleLoginSuccess}
        />
      )}

      {(showCreateLobby || editingLobby) && (
        <CreateLobbyModal
          availableTags={platformTags}
          editingLobby={editingLobby}
          onClose={() => {
            setShowCreateLobby(false);
            setEditingLobby(null);
          }}
          onCreate={(data) => {
            if (editingLobby) {
              handleSaveEditLobby(data);
              setEditingLobby(null);
            } else {
              handleCreateLobby(data);
              setShowCreateLobby(false);
            }
          }}
        />
      )}

      {applyingLobby && (
        <ApplyModal
          lobby={applyingLobby}
          currentUser={currentUser}
          onClose={() => setApplyingLobby(null)}
          onSubmit={handleConfirmApply}
        />
      )}

      {showReportModal && (
        <ReportModal
          target={reportTarget}
          onClose={() => {
            setShowReportModal(false);
            setReportTarget(null);
          }}
          onSubmit={handleSubmitReport}
        />
      )}

      {reviewingApplicant && (
        <ApplicantModal
          applicant={reviewingApplicant}
          lobbyTitle={
            lobbiesList.find(
              (l) => String(l.id) === String(reviewingApplicant.lobbyId)
            )?.title ?? ""
          }
          onClose={() => setReviewingApplicant(null)}
          onAccept={() => handleAcceptApplicant(reviewingApplicant)}
          onDecline={() => handleDeclineApplicant(reviewingApplicant)}
        />
      )}

      {acceptedModalData && (
        <AcceptedModal
          name={acceptedModalData.name}
          lobbyTitle={acceptedModalData.lobbyTitle}
          onClose={() => setAcceptedModalData(null)}
          onChat={() => openGroupChat(acceptedModalData.lobbyId)}
          onDM={() => openDMThread(acceptedModalData.threadId)}
        />
      )}

      {/* ── Slide-in Right Panels ── */}
      {activeApplicantsLobbyId && (
        <ApplicantsPanel
          applicants={applicantsList}
          lobbyId={activeApplicantsLobbyId}
          lobbyTitle={activeApplicantsLobbyTitle}
          onClose={() => setActiveApplicantsLobbyId(null)}
          onReview={(app) => setReviewingApplicant(app)}
          onRemoveMember={handleRemoveMember}
        />
      )}

      {activeChatLobbyId && activeChatLobby && (
        <LobbyChatPanel
          lobbyId={activeChatLobbyId}
          lobbyTitle={activeChatLobby.title}
          lobbyStatus={activeChatLobby.status}
          lobbyHost={activeChatLobby.handle || activeChatLobby.host}
          lobbyCategory={activeChatLobby.category}
          lobbyAvatar={activeChatLobby.avatar}
          lobbyJoined={activeChatLobby.joined}
          lobbyMax={activeChatLobby.max}
          messages={activeChatLobby.chatMessages || []}
          onClose={handleCloseGroupChat}
          onDeleteChat={handleDeleteGroupChat}
          onCompleteLobby={handleCompleteLobby}
          onSend={handleSendGroupChatMessage}
        />
      )}

      {activeDMThreadId && activeDMThread && (
        <DMPanel
          thread={activeDMThread}
          onClose={() => setActiveDMThreadId("")}
          onSend={handleSendDMMessage}
          onBack={() => {
            setActiveDMThreadId("");
            navigate("/messages");
          }}
          onDeleteDM={handleDeleteDM}
        />
      )}

      {/* ── Post-Lobby Teammate Rating Modal ── */}
      {ratingLobby && (
        <PostLobbyRatingModal
          lobby={ratingLobby}
          applicants={applicantsList}
          usersList={usersList}
          currentUser={currentUser}
          onRateUser={handleRateUser}
          onClose={() => setRatingLobby(null)}
          toast={showToast}
        />
      )}
    </>
  );
}
