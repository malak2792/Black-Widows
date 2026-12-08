import React, { useState, useEffect } from "react";
import StarRating from "./StarRating";
import {
  getReviewsByCourse,
  addReview,
  getMyReview,
  deleteMyReview,
} from "../utils/storageApi";
import { isStudent } from "../utils/roles";

// تقييمات الكورس: اضافه + عرض (طالب واحد = تقييم واحد)
function Reviews({ courseId, user, onChange }) {
  const [reviews, setReviews] = useState([]);
  const [myReview, setMyReview] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [version, setVersion] = useState(0);

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const isStudentUser = !!user && isStudent(user);

  // هات تقييمات الكورس + تقييمي انا (وتتحدث بعد اي اضافه او حذف)
  useEffect(() => {
    let cancelled = false;
    Promise.all([
      getReviewsByCourse(courseId),
      isStudentUser ? getMyReview(courseId).catch(() => null) : Promise.resolve(null),
    ])
      .then(([list, mine]) => {
        if (cancelled) return;
        setReviews(list);
        setMyReview(mine);
      })
      .catch(console.error)
      .finally(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [courseId, version, isStudentUser]);

  const reloadAll = () => {
    setVersion((n) => n + 1); // حدّث القايمه دي
    if (onChange) onChange(); // وحدّث متوسط النجوم في الصفحه الاب
  };

  // الاحدث الاول
  const sorted = [...reviews].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (rating === 0) {
      setIsError(true);
      setMessage("Please choose a rating from 1 to 5 stars.");
      return;
    }

    if (comment.trim().length < 5) {
      setIsError(true);
      setMessage("Please write a comment (at least 5 characters).");
      return;
    }

    setSubmitting(true);
    try {
      await addReview(courseId, {
        rating,
        comment: comment.trim(),
        anonymous,
      });

      setRating(0);
      setComment("");
      setAnonymous(false);
      setIsError(false);
      setMessage("Thank you! Your review was added.");
      reloadAll();
    } catch (error) {
      setIsError(true);
      setMessage(error.message);
      setVersion((n) => n + 1);
    } finally {
      setSubmitting(false);
    }
  };

  // الطالب يمسح تقييمه عشان يكتب تاني
  const handleDeleteMine = async () => {
    if (!window.confirm("Delete your review?")) return;
    try {
      await deleteMyReview(courseId);
      setIsError(false);
      setMessage("Your review was deleted.");
      reloadAll();
    } catch (error) {
      setIsError(true);
      setMessage(error.message);
    }
  };

  return (
    <section className="reviews-section">
      <h3 className="section-title">Reviews ({sorted.length})</h3>

      {message && (
        <div className={`alert-box ${isError ? "error-box" : "success-box"}`}>
          {message}
        </div>
      )}

      {/* حالات المستخدم المختلفه */}
      {!user && (
        <div className="hint-box">Login as a student to write a review.</div>
      )}

      {user && !isStudentUser && (
        <div className="hint-box">
          Instructors can read reviews but cannot write them.
        </div>
      )}

      {isStudentUser && myReview && (
        <div className="hint-box">
          You already reviewed this course.{" "}
          <button type="button" className="link-btn" onClick={handleDeleteMine}>
            Delete my review
          </button>{" "}
          to write a new one.
        </div>
      )}

      {/* فورم التقييم */}
      {isStudentUser && loaded && !myReview && (
        <form className="review-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <span className="field-label">Your Rating</span>
            <div className="star-input">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  type="button"
                  key={n}
                  className={`star-btn ${n <= rating ? "on" : ""}`}
                  onClick={() => setRating(n)}
                  aria-label={`${n} star${n > 1 ? "s" : ""}`}
                >
                  ★
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="review-comment">Your Comment</label>
            <textarea
              id="review-comment"
              rows="3"
              placeholder="Share your experience with this course..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
          </div>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={anonymous}
              onChange={(e) => setAnonymous(e.target.checked)}
            />
            Post anonymously
          </label>

          <button
            type="submit"
            className="btn-primary btn-inline"
            disabled={submitting}
          >
            {submitting ? "Submitting..." : "Submit Review"}
          </button>
        </form>
      )}

      {/* قايمه التقييمات */}
      {!loaded ? (
        <div className="empty-state">Loading reviews...</div>
      ) : sorted.length === 0 ? (
        <div className="empty-state">
          No reviews yet. Be the first to review this course.
        </div>
      ) : (
        <div className="review-list">
          {sorted.map((review) => {
            const isMine = Boolean(
              myReview && String(review.id) === String(myReview.id)
            );
            const authorName = review.anonymous
              ? "Anonymous student"
              : review.userName?.trim() || "Anonymous student";
            return (
              <div className="review-item" key={review.id}>
                <div className="review-header">
                  <span className="review-author">
                    {authorName}
                    {isMine && " (you)"}
                  </span>
                  <span className="review-date">
                    {new Date(review.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <StarRating value={review.rating} />
                <p className="review-comment">{review.comment}</p>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default Reviews;