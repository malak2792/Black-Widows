import React, { useState } from "react";
import CourseCard from "./CourseCard";
import CourseSearch from "./CourseSearch";
import { getCourses, getCourseStats } from "../utils/storage";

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

  const courses = getCourses();
  // اقسام فريده من الكورسات الموجوده
  const departments = [...new Set(courses.map((c) => c.department))].sort();

  // تغيير اي فلتر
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

  // طبق البحث والفلاتر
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
      Number(minRating) === 0 ||
      getCourseStats(course.id).average >= Number(minRating);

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

        {/* زرار اضافه كورس لاي حد مسجل دخول */}
        {user && (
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
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default CourseList;