import React, { useEffect, useState } from "react";
import { getCourses, getReviews } from "../utils/storageApi";
import { isCourseOwner } from "../utils/courseOwner";
import "./Dashboard.css";

const STARS = [5, 4, 3, 2, 1];

// حساب المتوسط وتوزيع النجوم لكورس واحد
const buildStats = (reviews) => {
  const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  let sum = 0;
  reviews.forEach((r) => {
    const rating = Math.round(Number(r.rating));
    if (distribution[rating] !== undefined) distribution[rating] += 1;
    sum += Number(r.rating) || 0;
  });
  return {
    count: reviews.length,
    average: reviews.length ? sum / reviews.length : 0,
    distribution,
  };
};

// لوحه نتائج وتحليلات للدكتور: كورساته هو بس
function Dashboard({ user, onOpenCourse }) {
  const [courses, setCourses] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    Promise.all([getCourses(), getReviews()])
      .then(([courseList, reviewList]) => {
        if (cancelled) return;
        setCourses(courseList);
        setReviews(reviewList);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Could not load results.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!user || user.role !== "Instructor") return null;

  if (loading) return <p className="dash-message">Loading results...</p>;
  if (error) return <div className="alert-box error-box">{error}</div>;

  // كورسات الدكتور بس + احصائيات كل كورس
  const myCourses = courses
    .filter((course) => isCourseOwner(course, user))
    .map((course) => {
      const courseReviews = reviews.filter(
        (r) => String(r.courseId) === String(course.id)
      );
      return { course, stats: buildStats(courseReviews) };
    });

  const totalReviews = myCourses.reduce((n, item) => n + item.stats.count, 0);
  const weightedSum = myCourses.reduce(
    (n, item) => n + item.stats.average * item.stats.count,
    0
  );
  const overall = totalReviews ? weightedSum / totalReviews : 0;

  return (
    <div className="dash">
      <h2 className="card-title">Results Dashboard</h2>
      <p className="card-subtitle">
        Ratings and trends for your courses only. Anonymous feedback stays
        anonymous.
      </p>

      <div className="dash-summary">
        <div className="dash-stat">
          <span className="dash-stat-value">{myCourses.length}</span>
          <span className="dash-stat-label">My courses</span>
        </div>
        <div className="dash-stat">
          <span className="dash-stat-value">{totalReviews}</span>
          <span className="dash-stat-label">Total reviews</span>
        </div>
        <div className="dash-stat">
          <span className="dash-stat-value">
            {totalReviews ? overall.toFixed(1) : "-"}
          </span>
          <span className="dash-stat-label">Overall average</span>
        </div>
      </div>

      {myCourses.length === 0 ? (
        <p className="dash-message">
          You have not created any courses yet. Create one to start collecting
          feedback.
        </p>
      ) : (
        <div className="dash-list">
          {myCourses.map(({ course, stats }) => (
            <div className="dash-card" key={course.id}>
              <div className="dash-card-head">
                <div>
                  <h3 className="dash-course-title">{course.title}</h3>
                  <span className="dash-course-code">{course.code}</span>
                </div>
                <div className="dash-average">
                  <span className="dash-average-value">
                    {stats.count ? stats.average.toFixed(1) : "-"}
                  </span>
                  <span className="dash-average-label">
                    {stats.count}{" "}
                    {stats.count === 1 ? "student" : "students"} rated
                  </span>
                </div>
              </div>

              {stats.count === 0 ? (
                <p className="dash-message">No reviews yet.</p>
              ) : (
                <div className="dash-bars">
                  {STARS.map((star) => {
                    const count = stats.distribution[star];
                    const percent = (count / stats.count) * 100;
                    return (
                      <div className="dash-bar-row" key={star}>
                        <span className="dash-bar-label">{star} ★</span>
                        <div className="dash-bar-track">
                          <div
                            className="dash-bar-fill"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                        <span className="dash-bar-count">{count}</span>
                      </div>
                    );
                  })}
                </div>
              )}

              <button
                type="button"
                className="btn-secondary btn-small"
                onClick={() => onOpenCourse(course.id)}
              >
                View course
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Dashboard;