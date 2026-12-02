import React, { useState, useEffect } from "react";
import ImageUpload from "./ImageUpload";
import { getCourses } from "../utils/storageApi";

// فورم الكورس (بيستخدمه Create و Update)
// onSubmit ممكن يرجع رساله خطا (نص) لو فيه مشكله، وممكن تكون async
function CourseForm({ initialValues, submitLabel, onSubmit, onCancel }) {
  const [form, setForm] = useState(initialValues);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [departments, setDepartments] = useState([]);

  // اقتراحات الاقسام الموجوده (من الباك)
  useEffect(() => {
    getCourses()
      .then((list) =>
        setDepartments([...new Set(list.map((c) => c.department))])
      )
      .catch(() => {});
  }, []);

  // handler واحد لكل الحقول النصيه
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  // بنخزن لينك الصوره (من Cloudinary) مش الصوره نفسها
  const handleImageChange = (url) => {
    setForm((prev) => ({ ...prev, image: url }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (uploading) {
      setError("Please wait until the image finishes uploading.");
      return;
    }

    // تحقق من المدخلات
    if (
      !form.code.trim() ||
      !form.title.trim() ||
      !form.instructor.trim() ||
      !form.department.trim() ||
      !form.description.trim()
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    if (form.description.trim().length < 10) {
      setError("Description must be at least 10 characters.");
      return;
    }

    setSubmitting(true);
    const result = await onSubmit({
      ...form,
      code: form.code.trim().toUpperCase(),
      title: form.title.trim(),
      instructor: form.instructor.trim(),
      department: form.department.trim(),
      description: form.description.trim(),
    });

    // لو الاب رجع رساله خطا اعرضها (ولو نجح الاب بينقلنا لصفحه تانيه)
    if (result) {
      setError(result);
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {error && <div className="alert-box error-box">{error}</div>}

      <div className="form-row-2">
        <div className="form-group">
          <label htmlFor="course-code">Course Code</label>
          <input
            id="course-code"
            name="code"
            type="text"
            placeholder="e.g., CS309"
            value={form.code}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="course-department">Department</label>
          <input
            id="course-department"
            name="department"
            type="text"
            list="department-options"
            placeholder="e.g., Computer Science"
            value={form.department}
            onChange={handleChange}
          />
          <datalist id="department-options">
            {departments.map((dept) => (
              <option key={dept} value={dept} />
            ))}
          </datalist>
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="course-title">Course Title</label>
        <input
          id="course-title"
          name="title"
          type="text"
          placeholder="e.g., Full-Stack Web Development"
          value={form.title}
          onChange={handleChange}
        />
      </div>

      <div className="form-group">
        <label htmlFor="course-instructor">Instructor</label>
        <input
          id="course-instructor"
          name="instructor"
          type="text"
          placeholder="e.g., Dr. Omar Salah"
          value={form.instructor}
          onChange={handleChange}
        />
      </div>

      <div className="form-group">
        <label htmlFor="course-description">Description</label>
        <textarea
          id="course-description"
          name="description"
          rows="4"
          placeholder="What is this course about?"
          value={form.description}
          onChange={handleChange}
        />
      </div>

      {/* رفع الصوره */}
      <ImageUpload
        value={form.image}
        onChange={handleImageChange}
        onUploadingChange={setUploading}
      />

      <div className="form-actions">
        <button
          type="submit"
          className="btn-primary btn-inline"
          disabled={submitting || uploading}
        >
          {submitting ? "Saving..." : submitLabel}
        </button>
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export default CourseForm;