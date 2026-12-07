import React, { useEffect, useState } from "react";
import { getCourseStats } from "../utils/storageApi";
import StarRating from "./StarRating";

function ResultsDashboard() {
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    getCourseStats()
      .then((list) => {
        if (!cancelled) setStats(list);
      })
      .catch((requestError) => {
        if (!cancelled) setError(requestError.message || "Could not load results.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="page">
        <div className="empty-state">Loading results...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page">
        <div className="alert-box error-box">{error}</div>
      </div>
    );
  }

  return (
    <div className="page results-page">
      <div className="page-header">
        <div>
          <h2 className="page-title">Evaluation Results</h2>
          <p className="page-subtitle">
            Aggregated course feedback. Individual identities are not shown.
          </p>
        </div>
      </div>

      {stats.length === 0 ? (
        <div className="empty-state">No feedback has been submitted yet.</div>
      ) : (
        <div className="results-grid">
          {stats.map((item) => (
            <article className="result-card" key={item.course.id}>
              <div className="result-card-header">
                <div>
                  <span className="course-code">
                    {item.course.code || "Course"}
                  </span>
                  <h3 className="course-title">
                    {item.course.title || "Course"}
                  </h3>
                </div>
                <div className="result-count">
                  <strong>{item.count}</strong>
                  <span>responses</span>
                </div>
              </div>

              <div className="result-rating">
                <StarRating
                  value={item.averageRating}
                  count={item.count}
                />
              </div>

              <div className="distribution-list">
                {[5, 4, 3, 2, 1].map((rating) => {
                  const count = item.distribution[rating] || 0;
                  const percentage =
                    item.count > 0 ? Math.round((count / item.count) * 100) : 0;
                  return (
                    <div className="distribution-row" key={rating}>
                      <span>{rating} star</span>
                      <div className="distribution-bar">
                        <div
                          className="distribution-fill"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <strong>{count}</strong>
                    </div>
                  );
                })}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default ResultsDashboard;
