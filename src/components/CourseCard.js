import React, { useState, useEffect } from "react";
import StarRating from "./StarRating";
import { getCart, saveCart } from "../utils/storageApi";
import { isStudent as studentRole } from "../utils/roles";

// 6 الوان فاتحه للمواد (الاستايل في App.css: thumb-0 ... thumb-5)
const THUMB_COUNT = 6;

// كارت كورس واحد (View Details + Add to Cart)
// stats = { average, count } بتيجي من الصفحه الاب
// colorIndex = ترتيب الكورس عشان نختار لونه
function CourseCard({
  course,
  onOpen,
  user,
  onCartChange,
  onNavigate,
  stats = { average: 0, count: 0 },
  colorIndex = 0,
}) {
  const [inCart, setInCart] = useState(false);
  const [busy, setBusy] = useState(false);

  // السله للطلاب بس
  const isStudent = !!user && studentRole(user);
  const email = user ? user.email : null;

  // هات حاله السله للطالب من الباك
  useEffect(() => {
    if (!isStudent) {
      setInCart(false);
      return;
    }
    let cancelled = false;
    getCart(email)
      .then((ids) => {
        if (!cancelled) setInCart(ids.includes(course.id));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isStudent, email, course.id]);

  // اضافه او ازاله الكورس من السله
  const handleCart = async () => {
    // الزائر يسجل دخول الاول
    if (!user) {
      if (onNavigate) onNavigate("login");
      return;
    }
    if (busy) return;

    setBusy(true);
    try {
      const cart = await getCart(email);
      const updated = cart.includes(course.id)
        ? cart.filter((id) => id !== course.id)
        : [...cart, course.id];
      await saveCart(email, updated);
      setInCart(updated.includes(course.id));
      if (onCartChange) onCartChange();
    } catch (error) {
      alert(error.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="course-card">
      {/* الجزء العلوي الملون: كود الماده او الصوره */}
      <div className={`course-thumb thumb-${colorIndex % THUMB_COUNT}`}>
        {course.image ? (
          <img src={course.image} alt={course.title} />
        ) : (
          <span>{course.code}</span>
        )}
      </div>

      <div className="course-body">
        {/* لو فيه صوره، الكود بيظهر هنا بدل الجزء الملون */}
        {course.image && <span className="course-code">{course.code}</span>}
        <h3 className="course-title">{course.title}</h3>
        <p className="course-meta">
          {course.instructor} • {course.department}
        </p>
        <StarRating value={stats.average} count={stats.count} />

        <div className="card-actions">
          <button
            type="button"
            className="btn-primary btn-small"
            onClick={() => onOpen(course.id)}
          >
            View Details
          </button>

          {/* زرار السله: للطالب والزائر (الدكتور مش بيستخدم السله) */}
          {(!user || isStudent) && (
            <button
              type="button"
              className={`btn-cart ${inCart ? "in-cart" : ""}`}
              onClick={handleCart}
              disabled={busy}
              title={inCart ? "Click to remove from cart" : "Add to cart"}
            >
              {inCart ? "✓ Added to Cart" : "🛒 Add to Cart"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default CourseCard;