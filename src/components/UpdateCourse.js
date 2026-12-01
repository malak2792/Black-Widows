import React from "react";
import CourseForm from "./CourseForm";
import { getCourses, getCourseById, saveCourses } from "../utils/storage";

// صفحه تعديل كورس موجود (لاي مستخدم مسجل دخول في Week 2)
function UpdateCourse({ user, courseId, onDone, onCancel }) {
  const course = getCourseById(courseId);

  // لو مش مسجل دخول
  if (!user) {
    return (
      <div className="auth-card profile-empty-card">
        <h2 className="card-title">Login Required</h2>
        <p className="card-subtitle">Please login to edit courses.</p>
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Back
        </button>
      </div>
    );
  }

  // لو الكورس اتمسح
  if (!course) {
    return (
      <div className="auth-card profile-empty-card">
        <h2 className="card-title">Course not found</h2>
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Back
        </button>
      </div>
    );
  }

  const handleSubmit = (values) => {
    const courses = getCourses();

    // الكود ميتكررش مع كورس تاني
    const codeExists = courses.some(
      (c) =>
        c.id !== courseId && c.code.toLowerCase() === values.code.toLowerCase()
    );
    if (codeExists) {
      return "Another course already uses this code.";
    }

    const updated = courses.map((c) =>
      c.id === courseId ? { ...c, ...values } : c
    );

    try {
      saveCourses(updated);
    } catch (error) {
      return "Could not save the changes. Storage is full, try a smaller image.";
    }

    onDone(courseId);
  };

  return (
    <div className="auth-card course-form-card">
      <h2 className="card-title">Edit Course</h2>
      <p className="card-subtitle">Update the information of {course.code}.</p>

      <CourseForm
        initialValues={{
          code: course.code,
          title: course.title,
          instructor: course.instructor,
          department: course.department,
          description: course.description,
          image: course.image || "",
        }}
        submitLabel="Save Changes"
        onSubmit={handleSubmit}
        onCancel={onCancel}
      />
    </div>
  );
}

export default UpdateCourse;