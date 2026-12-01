import React, { useState, useEffect } from "react";
import CourseForm from "./CourseForm";
import { getCourseById, updateCourse } from "../utils/storageApi";

// صفحه تعديل كورس موجود
function UpdateCourse({ user, courseId, onDone, onCancel }) {
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCourseById(courseId)
      .then(setCourse)
      .finally(() => setLoading(false));
  }, [courseId]);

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

  if (loading) {
    return (
      <div className="auth-card profile-empty-card">
        <p className="card-subtitle">Loading...</p>
      </div>
    );
  }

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

  const handleSubmit = async (values) => {
    try {
      await updateCourse(courseId, values);
      onDone(courseId);
    } catch (error) {
      return error.message;
    }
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