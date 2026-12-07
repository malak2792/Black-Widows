import React, { useState, useEffect } from "react";
import CourseCard from "./CourseCard";
import CourseSearch from "./CourseSearch";
import { getCourses, getReviews, calcStats } from "../utils/storageApi";
import { isInstructor } from "../utils/roles";

// قايمة الكورسات مع البحث والفلترة
function CourseList({
  user,
  onOpenCourse,
  onCreateCourse,
  onCartChange,
  onNavigate,
}) {
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("All");
  const [minRating, setMinRating] = useState("0");

  const [courses, setCourses] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // الدكتور بس هو اللي يقدر يضيف كورس
  const isInstructorUser = !!user && isInstructor(user);

  // هات الكورسات والتقييمات من الباك أول ما الصفحة تفتح
  useEffect(() => {
    Promise.all([getCourses(), getReviews()])
      .then(([courseList, reviewList]) => {
        setCourses(courseList);
        setReviews(reviewList);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="page">
        <div className="empty-state">Loading courses...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page">
        <div className="empty-state">{error}</div>
      </div>
    );
  }

  // أقسام فريدة من الكورسات الموجودة
  const departments = [...new Set(courses.map((c) => c.department))].sort();

  const getAverage = (courseId) =>
    calcStats(reviews.filter((r) => r.courseId === courseId)).average;

  const handleChange = (field, value) => {
    if (field === "search") setSearch(value);
    if (field === "department") setDepartment(value);
    if (field === "minRating") setMinRating(value);
  };

  const handleReset = () => {
    setSearch("");
    setDepartment("All");
    setMinRating("0");
  };

  const filteredCourses = courses.filter((course) => {
    const text = search.trim().toLowerCase();
    const matchesText =
      !text ||
      course.title.toLowerCase().includes(text) ||
      course.code.toLowerCase().includes(text) ||
      course.instructor.toLowerCase().includes(text);
    const matchesDepartment =
      department === "All" || course.department === department;
    const matchesRating =
      Number(minRating) === 0 || getAverage(course.id) >= Number(minRating);

    return matchesText && matchesDepartment && matchesRating;
  });

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h2 className="page-title">Courses</h2>
          <p className="page-subtitle">
            Showing {filteredCourses.length} of {courses.length} course(s).
          </p>
        </div>

        {isInstructorUser && (
          <button
            type="button"
            className="btn-primary btn-inline"
            onClick={onCreateCourse}
          >
            + Add Course
          </button>
        )}
      </div>

      <CourseSearch
        search={search}
        department={department}
        minRating={minRating}
        departments={departments}
        onChange={handleChange}
        onReset={handleReset}
      />

      {filteredCourses.length === 0 ? (
        <div className="empty-state">No courses match your search.</div>
      ) : (
        <div className="course-grid">
          {filteredCourses.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              onOpen={onOpenCourse}
              user={user}
              onCartChange={onCartChange}
              onNavigate={onNavigate}
              stats={calcStats(reviews.filter((r) => r.courseId === course.id))}
              colorIndex={courses.indexOf(course)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default CourseList;