import React from "react";
import CourseCard from "./CourseCard";
import { getCourses, getReviews, getCourseStats } from "../utils/storage";

// الصفحه الرئيسيه: ترحيب + ارقام سريعه + اعلي الكورسات تقييما
function Home({ user, onNavigate, onOpenCourse, onCartChange }) {
  const courses = getCourses();
  const reviews = getReviews();

  // متوسط كل التقييمات
  const overallAverage =
    reviews.length > 0
      ? reviews.reduce((total, r) => total + r.rating, 0) / reviews.length
      : 0;

  // اعلي 3 كورسات تقييما (اللي ليها تقييمات بس)
  const topCourses = courses
    .map((course) => ({ course, ...getCourseStats(course.id) }))
    .filter((item) => item.count > 0)
    .sort((a, b) => b.average - a.average)
    .slice(0, 3);

  // بيانات كروت الارقام (ايقونة + لون + عنوان + قيمة)
  const stats = [
    {
      icon: "📚",
      color: "blue",
      label: "Courses",
      value: courses.length,
    },
    {
      icon: "💬",
      color: "pink",
      label: "Reviews",
      value: reviews.length,
    },
    {
      icon: "⭐",
      color: "yellow",
      label: "Average Rating",
      value: overallAverage.toFixed(1),
    },
  ];

  return (
    <div className="page">
      {/* قسم الترحيب */}
      <section className="hero">
        <h1>
          {user
            ? `Welcome back, ${user.name}`
            : "Welcome to Course Feedback & Evaluation"}
        </h1>
        <p>
          Rate your courses, share honest feedback, and help instructors improve.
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

      {/* ارقام سريعه */}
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

      {/* اعلي الكورسات تقييما */}
      <h2 className="section-title">Top Rated Courses</h2>
      {topCourses.length === 0 ? (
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
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default Home;