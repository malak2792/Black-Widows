import React, { useState, useEffect } from "react";
import CourseCard from "./CourseCard";
import { getCourses, getReviews, calcStats } from "../utils/storageApi";
import { isInstructor } from "../utils/roles";

// الصفحة الرئيسية: ترحيب + أرقام سريعة + أعلى الكورسات تقييماً
function Home({ user, onNavigate, onOpenCourse, onCartChange }) {
  const [courses, setCourses] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const isInstructorUser = !!user && isInstructor(user);

  useEffect(() => {
    Promise.all([getCourses(), getReviews()])
      .then(([courseList, reviewList]) => {
        setCourses(courseList);
        setReviews(reviewList);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  // متوسط كل التقييمات
  const overallAverage =
    reviews.length > 0
      ? reviews.reduce((total, r) => total + r.rating, 0) / reviews.length
      : 0;

  // أعلى 3 كورسات تقييماً (اللي ليها تقييمات بس)
  const topCourses = courses
    .map((course) => ({
      course,
      ...calcStats(reviews.filter((r) => r.courseId === course.id)),
    }))
    .filter((item) => item.count > 0)
    .sort((a, b) => b.average - a.average)
    .slice(0, 3);

  const stats = [
    { icon: "📚", color: "blue", label: "Courses", value: courses.length },
    { icon: "💬", color: "pink", label: "Reviews", value: reviews.length },
    {
      icon: "⭐",
      color: "yellow",
      label: "Average Rating",
      value: overallAverage.toFixed(1),
    },
  ];

  return (
    <div className="page">
      <section className="hero">
        <h1>
          {user
            ? `Welcome back, ${user.name}`
            : "Welcome to Course Feedback & Evaluation"}
        </h1>
        <p>
          {isInstructorUser
            ? "Review the feedback on your courses and see how students rate them."
            : "Rate your courses, share honest feedback, and help instructors improve."}
        </p>
        <div className="hero-actions">
          <button
            type="button"
            className="btn-primary"
            onClick={() => onNavigate("courses")}
          >
            Browse Courses
          </button>
          {!user && (
            <button
              type="button"
              className="btn-secondary"
              onClick={() => onNavigate("login")}
            >
              Login
            </button>
          )}
        </div>
      </section>

      <section className="stats-grid">
        {stats.map((stat) => (
          <div className="stat-card" key={stat.label}>
            <div className={`stat-icon-box ${stat.color}`}>{stat.icon}</div>
            <div className="stat-info">
              <div className="stat-label">{stat.label}</div>
              <div className="stat-number">{stat.value}</div>
            </div>
          </div>
        ))}
      </section>

      <h2 className="section-title">Top Rated Courses</h2>
      {loading ? (
        <div className="empty-state">Loading...</div>
      ) : topCourses.length === 0 ? (
        <div className="empty-state">No ratings yet.</div>
      ) : (
        <div className="course-grid">
          {topCourses.map((item) => (
            <CourseCard
              key={item.course.id}
              course={item.course}
              onOpen={onOpenCourse}
              user={user}
              onCartChange={onCartChange}
              onNavigate={onNavigate}
              stats={{ average: item.average, count: item.count }}
              colorIndex={courses.indexOf(item.course)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default Home;