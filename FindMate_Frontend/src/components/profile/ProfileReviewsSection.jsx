import { useNavigate } from "react-router-dom";
import Avatar from "../ui/Avatar.jsx";
import { StarIcon } from "../ui/Icons.jsx";
import RateUserModal from "../modals/RateUserModal.jsx";

export default function ProfileReviewsSection({
  displayedUser,
  myUser,
  ratingData,
  isSelf,
  mobile,
  showRatingModal,
  setShowRatingModal,
  onRateUser,
  toast,
}) {
  const navigate = useNavigate();

  return (
    <div style={{ marginBottom: 28 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 14,
        }}
      >
        <div
          style={{
            fontSize: 12,
            fontWeight: 800,
            color: "var(--text-faint)",
            letterSpacing: "0.08em",
          }}
        >
          TEAMMATE RATINGS & REVIEWS ({ratingData.count})
        </div>

        {!isSelf && (
          <button
            onClick={() => setShowRatingModal(true)}
            style={{
              background: "none",
              border: "none",
              color: "#0856C8",
              fontSize: 13,
              fontWeight: 700,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            ⭐ Rate Teammate
          </button>
        )}
      </div>

      {/* Rating Summary Breakdown Box */}
      <div
        style={{
          background: "var(--bg-surface-alt)",
          border: "1px solid var(--border-subtle)",
          borderRadius: 16,
          padding: "20px 24px",
          marginBottom: 16,
          display: "grid",
          gridTemplateColumns: mobile ? "1fr" : "180px 1fr",
          gap: 24,
          alignItems: "center",
        }}
      >
        <div
          style={{
            textAlign: "center",
            padding: mobile ? "0 0 12px" : "0 12px 0 0",
            borderRight: mobile ? "none" : "1px solid var(--border-subtle)",
          }}
        >
          <div
            style={{
              fontSize: 44,
              fontWeight: 900,
              color: "var(--text-primary)",
              fontFamily: "var(--font-mono)",
              lineHeight: 1,
              marginBottom: 8,
            }}
          >
            {ratingData.count > 0 ? ratingData.average : "5.0"}
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: 3,
              marginBottom: 6,
            }}
          >
            {[1, 2, 3, 4, 5].map((star) => (
              <StarIcon
                key={star}
                size={18}
                filled={star <= Math.round(ratingData.average)}
                color="#F59E0B"
              />
            ))}
          </div>
          <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
            {ratingData.count} total{" "}
            {ratingData.count === 1 ? "review" : "reviews"}
          </div>
        </div>

        {/* Star Distribution Bars */}
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {[5, 4, 3, 2, 1].map((s) => {
            const count = ratingData.distribution[s] || 0;
            const pct =
              ratingData.count > 0
                ? Math.round((count / ratingData.count) * 100)
                : 0;
            return (
              <div
                key={s}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  fontSize: 12,
                }}
              >
                <span
                  style={{
                    width: 34,
                    color: "var(--text-muted)",
                    fontWeight: 600,
                  }}
                >
                  {s} ★
                </span>
                <div
                  style={{
                    flex: 1,
                    height: 8,
                    borderRadius: 4,
                    background: "var(--bg-card)",
                    overflow: "hidden",
                    border: "1px solid var(--border-subtle)",
                  }}
                >
                  <div
                    style={{
                      height: "100%",
                      width: `${pct}%`,
                      background: "#F59E0B",
                      borderRadius: 4,
                      transition: "width 0.3s ease",
                    }}
                  />
                </div>
                <span
                  style={{
                    width: 36,
                    textAlign: "right",
                    color: "var(--text-faint)",
                    fontSize: 11,
                  }}
                >
                  {count}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal Pop-up for Rating User */}
      {!isSelf && showRatingModal && (
        <RateUserModal
          user={displayedUser}
          onClose={() => setShowRatingModal(false)}
          onSubmit={({ score, comment }) => {
            const newReview = {
              id: `r_${Date.now()}`,
              rater: myUser.name,
              raterHandle: myUser.handle,
              raterAvatar: myUser.avatar,
              score,
              comment,
              date: "Just now",
            };

            if (onRateUser) {
              onRateUser(displayedUser.handle, newReview);
            } else {
              displayedUser.ratings = [
                newReview,
                ...(displayedUser.ratings || []),
              ];
            }

            setShowRatingModal(false);
            toast?.(
              `⭐ Rating submitted! ${displayedUser.name}'s rating updated to ${ratingData.average} ★`
            );
          }}
        />
      )}

      {/* Reviews List */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {(displayedUser.ratings || []).length === 0 ? (
          <div
            style={{
              padding: "28px 20px",
              background: "var(--bg-surface-alt)",
              borderRadius: 14,
              textAlign: "center",
              color: "var(--text-muted)",
              fontSize: 13,
            }}
          >
            No reviews submitted yet. Team up and be the first to leave
            feedback!
          </div>
        ) : (
          (displayedUser.ratings || []).map((review) => (
            <div
              key={review.id}
              style={{
                background: "var(--bg-surface-alt)",
                border: "1px solid var(--border-subtle)",
                borderRadius: 12,
                padding: "14px 18px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 6,
                }}
              >
                <div
                  onClick={() => {
                    if (review.raterHandle) {
                      navigate(`/profile/${review.raterHandle}`);
                    }
                  }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    cursor: review.raterHandle ? "pointer" : "default",
                  }}
                >
                  <Avatar initials={review.raterAvatar || "U"} size={28} />
                  <div>
                    <span
                      style={{
                        fontSize: 13,
                        fontWeight: 700,
                        color: "var(--text-primary)",
                      }}
                    >
                      {review.rater}
                    </span>
                    {review.raterHandle && (
                      <span
                        style={{
                          fontSize: 11,
                          color: "var(--text-faint)",
                          marginLeft: 6,
                        }}
                      >
                        @{review.raterHandle}
                      </span>
                    )}
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ display: "flex", gap: 2 }}>
                    {[1, 2, 3, 4, 5].map((s) => (
                      <StarIcon
                        key={s}
                        size={13}
                        filled={s <= review.score}
                        color="#F59E0B"
                      />
                    ))}
                  </div>
                  <span style={{ fontSize: 11, color: "var(--text-faint)" }}>
                    {review.date}
                  </span>
                </div>
              </div>

              <p
                style={{
                  margin: 0,
                  fontSize: 13,
                  color: "var(--text-secondary)",
                  lineHeight: 1.5,
                }}
              >
                "{review.comment}"
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
