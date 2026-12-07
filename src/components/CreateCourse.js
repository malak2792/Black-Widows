import React from "react";
import CourseForm from "./CourseForm";
import { createCourse } from "../utils/storageApi";
import { isInstructor } from "../utils/roles";

// صفحه اضافه كورس جديد (لاي مستخدم مسجل دخول)
function CreateCourse({ user, onDone, onCancel }) {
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

  // بترجع رساله الخطأ (لو حصل) عشان الفورم تعرضها
  const handleSubmit = async (values) => {
    try {
      const created = await createCourse({ ...values, createdBy: user.email });
      onDone(created.id);
    } catch (error) {
      return error.message;
    }
  };

  return (
    <div className="auth-card course-form-card">
      <h2 className="card-title">Add New Course</h2>
      <p className="card-subtitle">Fill in the course information below.</p>

      <CourseForm
        initialValues={{
          code: "",
          title: "",
          instructor: isInstructor(user) ? user.name : "",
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