import React, { useState, useEffect } from "react";
import StarRating from "./StarRating";
import Reviews from "./Reviews";
import {
  getCourseById,
  getReviewsByCourse,
  deleteCourse,
  getCart,
  saveCart,
  calcStats,
} from "../utils/storageApi";
import { isCourseOwner } from "../utils/courseOwner";

// صفحه تفاصيل كورس + الاكشنز + التقييمات
function CourseDetails({
  courseId,
  user,
  onBack,
  onEdit,
  onDeleted,
  onCartChange,
  onNavigate,
}) {
  const [course, setCourse] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [inCart, setInCart] = useState(false);
  const [loading, setLoading] = useState(true);
  // عداد لاعاده تحميل البيانات بعد اي تغيير
  const [version, setVersion] = useState(0);
  const refresh = () => setVersion((n) => n + 1);

  const isInstructor = user && user.role === "Instructor";
  const isStudent = user && !isInstructor;

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const [courseData, reviewList, cart] = await Promise.all([
          getCourseById(courseId),
          getReviewsByCourse(courseId).catch(() => []),
          isStudent ? getCart(user.email).catch(() => []) : Promise.resolve([]),
        ]);
        if (cancelled) return;
        setCourse(courseData);
        setReviews(reviewList);
        setInCart(cart.includes(courseId));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId, version, user]);

  if (loading) {
    return (
      <div className="page">
        <div className="empty-state">Loading...</div>
      </div>
    );
  }

  // لو الكورس مش موجود
  if (!course) {
    return (
      <div className="page">
        <div className="empty-state">Course not found.</div>
        <button type="button" className="btn-secondary" onClick={onBack}>
          ← Back to Courses
        </button>
      </div>
    );
  }

  const { average, count } = calcStats(reviews);

  // الدكتور اللي عمل الكورس بس هو اللي يعدل ويمسح
  const isOwner = isCourseOwner(course, user);

  // الطالب قيّم الكورس قبل كده؟ (ايميله بيرجع له حتى لو التقييم مجهول)
  const hasReviewed =
    isStudent &&
    reviews.some(
      (r) =>
        String(r.userEmail || "").toLowerCase() === user.email.toLowerCase()
    );

  // بعد اي تغيير في التقييمات: حدّث الصفحه وعدد السله في الـ Navbar
  // (الباك بيشيل الكورس من السله بعد التقييم)
  const handleReviewsChange = () => {
    refresh();
    onCartChange();
  };

  // اضافه او ازاله الكورس من السله
  const handleToggleCart = async () => {
    try {
      const cart = await getCart(user.email);
      const updated = cart.includes(course.id)
        ? cart.filter((id) => id !== course.id)
        : [...cart, course.id];
      await saveCart(user.email, updated);
      refresh();
      onCartChange();
    } catch (error) {
      alert(error.message);
    }
  };

  // حذف الكورس بعد تاكيد (الباك بيمسح تقييماته وبيشيله من السلات)
  const handleDelete = async () => {
    const confirmed = window.confirm(
      `Delete "${course.title}"? Its reviews will be deleted too. This cannot be undone.`
    );
    if (!confirmed) return;

    try {
      await deleteCourse(course.id);
      onDeleted();
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="page">
      <button type="button" className="btn-secondary" onClick={onBack}>
        ← Back to Courses
      </button>

      <div className="details-card">
        <div className="details-thumb">
          {course.image ? (
            <img src={course.image} alt={course.title} />
          ) : (
            <span>{course.code}</span>
          )}
        </div>

        <div className="details-info">
          <span className="course-code">{course.code}</span>
          <h2 className="card-title">{course.title}</h2>
          <StarRating value={average} count={count} />
          <p className="details-description">{course.description}</p>

          <div className="profile-info">
            <div className="info-row">
              <span className="info-label">Instructor</span>
              <span className="info-value">{course.instructor}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Department</span>
              <span className="info-value">{course.department}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Reviews</span>
              <span className="info-value">{count}</span>
            </div>
          </div>

          <div className="details-actions">
            {!user && (
              <>
                <span className="hint-text">
                  Login to add this course to your cart.
                </span>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => onNavigate("login")}
                >
                  Login
                </button>
              </>
            )}

            {isStudent && !hasReviewed && (
              <button
                type="button"
                className={inCart ? "btn-secondary" : "btn-primary btn-inline"}
                onClick={handleToggleCart}
              >
                {inCart ? "Remove from Cart" : "Add to Cart"}
              </button>
            )}

            {hasReviewed && (
              <span className="hint-text">✓ You reviewed this course.</span>
            )}

            {isOwner && (
              <>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={onEdit}
                >
                  Edit Course
                </button>
                <button
                  type="button"
                  className="btn-danger"
                  onClick={handleDelete}
                >
                  Delete Course
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <Reviews courseId={course.id} user={user} onChange={handleReviewsChange} />
    </div>
  );
}

export default CourseDetails;