import React, { useState } from "react";
import ImageUpload from "./ImageUpload";

function Profile({
  user,
  onLogout,
  onGoToLogin,
  onGoToRegister,
  onUpdateProfile,
}) {
  // حالة التعديل وبيانات الفورم
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({
    name: "",
    department: "",
    universityId: "",
    image: "",
  });
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");

  if (!user) {
    return (
      <div className="auth-card profile-empty-card">
        <h2 className="card-title">Profile Access</h2>
        <p className="card-subtitle">
          Please login or create an account first to view your profile.
        </p>

        <div className="empty-actions">
          <button type="button" className="btn-primary" onClick={onGoToLogin}>
            Go to Login
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={onGoToRegister}
          >
            Go to Register
          </button>
        </div>
      </div>
    );
  }

  // ابدأ التعديل بالبيانات الحالية
  const handleStartEdit = () => {
    setForm({
      name: user.name || "",
      department: user.department || "",
      universityId: user.universityId || "",
      image: user.image || "",
    });
    setUploading(false);
    setErrors({});
    setSuccessMessage("");
    setIsEditing(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  // تعديل دالة الحفظ لتصبح async وتحال مع خطأ الباك إند
  const handleSave = async (e) => {
    e.preventDefault();
    if (uploading) return;

    const newErrors = {};
    if (!form.name.trim()) {
      newErrors.name = "Please enter your full name.";
    }
    if (!form.department.trim()) {
      newErrors.department = "Please enter your department.";
    }
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    try {
      await onUpdateProfile({
        name: form.name.trim(),
        department: form.department.trim(),
        universityId: form.universityId.trim(),
        image: form.image,
      });
      setIsEditing(false);
      setSuccessMessage("Profile updated successfully.");
    } catch (error) {
      setErrors({ name: error.message || "Failed to update profile." });
    }
  };

  return (
    <div className="auth-card profile-card">
      <div
        className="avatar-circle"
        style={user.image ? { padding: 0, overflow: "hidden" } : undefined}
      >
        {user.image ? (
          <img
            src={user.image}
            alt={`${user.name} profile`}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : user.name ? (
          user.name.charAt(0).toUpperCase()
        ) : (
          "S"
        )}
      </div>
      <h2 className="card-title">{user.name}</h2>
      <p className="card-subtitle">
        {user.role || "Student"} • {user.department || "Computer Science"}
      </p>

      {successMessage && (
        <div className="alert-box success-box">{successMessage}</div>
      )}

      {isEditing ? (
        /* فورم تعديل البيانات */
        <form onSubmit={handleSave} noValidate style={{ textAlign: "left" }}>
          <ImageUpload
            variant="avatar"
            label="Profile Picture"
            value={form.image}
            onChange={(url) => setForm((prev) => ({ ...prev, image: url }))}
            onUploadingChange={setUploading}
          />

          <div className="form-group">
            <label htmlFor="profile-name">Full Name</label>
            <input
              id="profile-name"
              name="name"
              type="text"
              className={errors.name ? "input-error" : ""}
              value={form.name}
              onChange={handleChange}
            />
            {errors.name && <span className="field-error">{errors.name}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="profile-email">University Email</label>
            <input
              id="profile-email"
              type="email"
              value={user.email}
              disabled
            />
          </div>

          <div className="form-group">
            <label htmlFor="profile-id">University ID</label>
            <input
              id="profile-id"
              name="universityId"
              type="text"
              value={form.universityId}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="profile-dept">Department</label>
            <input
              id="profile-dept"
              name="department"
              type="text"
              className={errors.department ? "input-error" : ""}
              value={form.department}
              onChange={handleChange}
            />
            {errors.department && (
              <span className="field-error">{errors.department}</span>
            )}
          </div>

          <div className="form-actions">
            <button
              type="submit"
              className="btn-primary btn-inline"
              disabled={uploading}
            >
              Save Changes
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setIsEditing(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          <div className="profile-info">
            <div className="info-row">
              <span className="info-label">University Email</span>
              <span className="info-value">{user.email}</span>
            </div>
            {user.universityId && (
              <div className="info-row">
                <span className="info-label">University ID</span>
                <span className="info-value">{user.universityId}</span>
              </div>
            )}
            <div className="info-row">
              <span className="info-label">Department</span>
              <span className="info-value">
                {user.department || "Computer Science"}
              </span>
            </div>
            <div className="info-row">
              <span className="info-label">Account Role</span>
              <span className="info-value">{user.role || "Student"}</span>
            </div>
          </div>

          <button
            type="button"
            className="btn-secondary"
            style={{ width: "100%", marginBottom: 10 }}
            onClick={handleStartEdit}
          >
            Edit Profile
          </button>

          <button type="button" className="btn-logout" onClick={onLogout}>
            Logout
          </button>
        </>
      )}
    </div>
  );
}

export default Profile;