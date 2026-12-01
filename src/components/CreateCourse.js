import React from "react";
import CourseForm from "./CourseForm";
import { getCourses, saveCourses, generateId } from "../utils/storage";

// صفحه اضافه كورس جديد (لاي مستخدم مسجل دخول في Week 2)
function CreateCourse({ user, onDone, onCancel }) {
  // لو مش مسجل دخول
  if (!user) {
    return (
      <div className="auth-card profile-empty-card">
        <h2 className="card-title">Login Required</h2>
        <p className="card-subtitle">Please login to add a new course.</p>
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Back to Courses
        </button>
      </div>
    );
  }

  const handleSubmit = (values) => {
    const courses = getCourses();

    // كود الكورس ميتكررش
    const codeExists = courses.some(
      (c) => c.code.toLowerCase() === values.code.toLowerCase()
    );
    if (codeExists) {
      return "A course with this code already exists.";
    }

    const newCourse = {
      id: generateId("course"),
      ...values,
      createdBy: user.email,
    };

    try {
      saveCourses([...courses, newCourse]);
    } catch (error) {
      return "Could not save the course. Storage is full, try a smaller image.";
    }

    onDone(newCourse.id);
  };

  return (
    <div className="auth-card course-form-card">
      <h2 className="card-title">Add New Course</h2>
      <p className="card-subtitle">Fill in the course information below.</p>

      <CourseForm
        initialValues={{
          code: "",
          title: "",
          instructor: user.role === "Instructor" ? user.name : "",
          department: user.department || "",
          description: "",
          image: "",
        }}
        submitLabel="Create Course"
        onSubmit={handleSubmit}
        onCancel={onCancel}
      />
    </div>
  );
}

export default CreateCourse;