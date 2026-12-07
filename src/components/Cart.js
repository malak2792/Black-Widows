import React, { useState, useEffect } from "react";
import { getCart, saveCart, getCourses } from "../utils/storageApi";
import { isInstructor, isStudent } from "../utils/roles";

// سله الكورسات اللي الطالب هيقيمها
function Cart({ user, onOpenCourse, onCartChange, onNavigate }) {
  const [ids, setIds] = useState([]);
  const [allCourses, setAllCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || isInstructor(user)) {
      setLoading(false);
      return;
    }
    Promise.all([getCart(user.email), getCourses()])
      .then(([cart, courseList]) => {
        setIds(cart);
        setAllCourses(courseList);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) {
    return (
      <div className="auth-card profile-empty-card">
        <h2 className="card-title">Your Cart</h2>
        <p className="card-subtitle">
          Please login as a student to use the cart.
        </p>
        <button
          type="button"
          className="btn-primary btn-inline"
          onClick={() => onNavigate("login")}
        >
          Go to Login
        </button>
      </div>
    );
  }

  if (isInstructor(user) || !isStudent(user)) {
    return (
      <div className="auth-card profile-empty-card">
        <h2 className="card-title">Your Cart</h2>
        <p className="card-subtitle">The cart is available for students only.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="page">
        <div className="empty-state">Loading...</div>
      </div>
    );
  }

  // الكورسات الموجوده فعلا (لو كورس اتمسح بنتجاهله)
  const courses = ids
    .map((id) => allCourses.find((c) => c.id === id))
    .filter(Boolean);

  const updateCart = async (newIds) => {
    try {
      await saveCart(user.email, newIds);
      setIds(newIds);
      onCartChange();
    } catch (error) {
      alert(error.message);
    }
  };

  const handleRemove = (id) => updateCart(ids.filter((x) => x !== id));

  const handleClear = () => {
    if (window.confirm("Remove all courses from your cart?")) {
      updateCart([]);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h2 className="page-title">My Cart</h2>
          <p className="page-subtitle">
            Courses you selected to give feedback on.
          </p>
        </div>
        {courses.length > 0 && (
          <button type="button" className="btn-secondary" onClick={handleClear}>
            Clear Cart
          </button>
        )}
      </div>

      {courses.length === 0 ? (
        <div className="empty-state">
          Your cart is empty.
          <div style={{ marginTop: 12 }}>
            <button
              type="button"
              className="btn-primary btn-inline"
              onClick={() => onNavigate("courses")}
            >
              Browse Courses
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="cart-list">
            {courses.map((course) => (
              <div className="cart-item" key={course.id}>
                <div className="cart-thumb">
                  {course.image ? (
                    <img src={course.image} alt={course.title} />
                  ) : (
                    <span>{course.code}</span>
                  )}
                </div>

                <div className="cart-info">
                  <span className="course-code">{course.code}</span>
                  <h3 className="course-title">{course.title}</h3>
                  <p className="course-meta">
                    {course.instructor} • {course.department}
                  </p>
                </div>

                <div className="cart-actions">
                  <button
                    type="button"
                    className="btn-primary btn-inline"
                    onClick={() => onOpenCourse(course.id)}
                  >
                    Give Feedback
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => handleRemove(course.id)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <strong>{courses.length}</strong> course(s) selected for feedback.
          </div>
        </>
      )}
    </div>
  );
}

export default Cart;