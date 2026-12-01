import React, { useState } from "react";
import StarRating from "./StarRating";
import Reviews from "./Reviews";
import {
  getCourses,
  getCourseById,
  getCourseStats,
  saveCourses,
  getReviews,
  saveReviews,
  getCart,
  saveCart,
} from "../utils/storage";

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
  // عداد بسيط لاعاده رسم الصفحه بعد اي تغيير
  const [, setRefresh] = useState(0);
  const refresh = () => setRefresh((n) => n + 1);

  const course = getCourseById(courseId);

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

  const { average, count } = getCourseStats(course.id);
  const isInstructor = user && user.role === "Instructor";
  const isStudent = user && !isInstructor;
  const inCart = isStudent ? getCart(user.email).includes(course.id) : false;

  // اضافه او ازاله الكورس من السله
  const handleToggleCart = () => {
    const cart = getCart(user.email);
    const updated = cart.includes(course.id)
      ? cart.filter((id) => id !== course.id)
      : [...cart, course.id];
    saveCart(user.email, updated);
    refresh();
    onCartChange();
  };

  // حذف الكورس بعد تاكيد
  const handleDelete = () => {
    const confirmed = window.confirm(
      `Delete "${course.title}"? Its reviews will be deleted too. This cannot be undone.`
    );
    if (!confirmed) return;

    saveCourses(getCourses().filter((c) => c.id !== course.id));
    saveReviews(getReviews().filter((r) => r.courseId !== course.id));

    // شيل الكورس من سله كل الطلاب كمان
    Object.keys(localStorage)
      .filter((key) => key.startsWith("cart_"))
      .forEach((key) => {
        try {
          const ids = JSON.parse(localStorage.getItem(key)) || [];
          localStorage.setItem(
            key,
            JSON.stringify(ids.filter((id) => id !== course.id))
          );
        } catch (error) {
          // لو السله بايظه تجاهلها
        }
      });

    onDeleted();
  };

  return (
    <div className="page">
      <button type="button" className="btn-secondary" onClick={onBack}>
        ← Back to Courses
      </button>

      <div className="details-card">
        {/* الصوره او كود الكورس */}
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

          {/* الاكشنز حسب حاله المستخدم */}
          <div className="details-actions">
            {!user && (
              <>
                <span className="hint-text">
                  Login to add this course to your cart or manage it.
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

            {/* السله للطالب */}
            {isStudent && (
              <button
                type="button"
                className={inCart ? "btn-secondary" : "btn-primary btn-inline"}
                onClick={handleToggleCart}
              >
                {inCart ? "Remove from Cart" : "Add to Cart"}
              </button>
            )}

            {/* تعديل وحذف لاي مستخدم مسجل دخول (Week 2) */}
            {user && (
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

      {/* التقييمات */}
      <Reviews courseId={course.id} user={user} onChange={refresh} />
    </div>
  );
}

export default CourseDetails;