import React, { useState } from "react";
import StarRating from "./StarRating";
import {
  getCourses,
  getCourseStats,
  getCart,
  saveCart,
} from "../utils/storage";

// 6 الوان فاتحه للمواد (الاستايل في App.css: thumb-0 ... thumb-5)
const THUMB_COUNT = 6;

// بيرجع اسم كلاس اللون حسب ترتيب الماده في القايمه
export const getThumbClass = (courseId) => {
  const index = getCourses().findIndex((c) => c.id === courseId);
  return `thumb-${(index < 0 ? 0 : index) % THUMB_COUNT}`;
};

// كارت كورس واحد (View Details + Add to Cart)
function CourseCard({ course, onOpen, user, onCartChange, onNavigate }) {
  // عداد بسيط لاعاده رسم الكارت بعد اي تغيير
  const [, setRefresh] = useState(0);

  const { average, count } = getCourseStats(course.id);

  // السله للطلاب بس
  const isStudent = user && user.role !== "Instructor";
  const inCart = isStudent ? getCart(user.email).includes(course.id) : false;

  // اضافه او ازاله الكورس من السله
  const handleCart = () => {
    // الزائر يسجل دخول الاول
    if (!user) {
      if (onNavigate) onNavigate("login");
      return;
    }

    const cart = getCart(user.email);
    const updated = cart.includes(course.id)
      ? cart.filter((id) => id !== course.id)
      : [...cart, course.id];

    saveCart(user.email, updated);
    setRefresh((n) => n + 1);
    if (onCartChange) onCartChange();
  };

  return (
    <div className="course-card">
      {/* الجزء العلوي الملون: كود الماده او الصوره */}
      <div className={`course-thumb ${getThumbClass(course.id)}`}>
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
        <StarRating value={average} count={count} />

        {/* الزراير تحت بعض */}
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