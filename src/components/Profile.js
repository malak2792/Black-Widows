import React, { useEffect, useState } from "react";
import ImageUpload from "./ImageUpload";
import { getProfile } from "../utils/storageApi";

function Profile({
  user,
  onLogout,
  onGoToLogin,
  onGoToRegister,
  onUpdateProfile,
}) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    department: "",
    avatar: "",
  });
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");
  const userId = user?.id;

  useEffect(() => {
    let cancelled = false;
    if (!userId) {
      setLoading(false);
      return () => {
        cancelled = true;
      };
    }
    setLoading(true);
    setLoadError("");
    getProfile()
      .then((data) => {
        if (!cancelled) setProfile(data);
      })
      .catch((error) => {
        if (!cancelled) setLoadError(error.message || "Failed to load profile.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [userId]);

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

  if (loading) {
    return (
      <div className="auth-card profile-card">
        <div className="empty-state">Loading profile...</div>
      </div>
    );
  }

  if (loadError || !profile) {
    return (
      <div className="auth-card profile-card">
        <div className="alert-box error-box">
          {loadError || "Profile not found."}
        </div>
      </div>
    );
  }

  const email = profile.user?.email || user.email;
  const role = profile.user?.role || user.role;
  const roleLabel = role.charAt(0).toUpperCase() + role.slice(1);

  const handleStartEdit = () => {
    setForm({
      fullName: profile.fullName || "",
      phone: profile.phone || "",
      department: profile.department || "",
      avatar: profile.avatar || "",
    });
    setUploading(false);
    setErrors({});
    setSuccessMessage("");
    setIsEditing(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    if (errors[name]) {
      setErrors((previous) => ({ ...previous, [name]: "" }));
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (uploading) return;

    const newErrors = {};
    if (!form.fullName.trim()) {
      newErrors.fullName = "Please enter your full name.";
    }
    if (!form.department.trim()) {
      newErrors.department = "Please enter your department.";
    }
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    try {
      const updatedProfile = await onUpdateProfile({
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        department: form.department.trim(),
        avatar: form.avatar,
      });
      setProfile(updatedProfile);
      setIsEditing(false);
      setSuccessMessage("Profile updated successfully.");
    } catch (error) {
      setErrors({ fullName: error.message || "Failed to update profile." });
    }
  };

  return (
    <div className="auth-card profile-card">
      <div
        className="avatar-circle"
        style={profile.avatar ? { padding: 0, overflow: "hidden" } : undefined}
      >
        {profile.avatar ? (
          <img
            src={profile.avatar}
            alt={`${profile.fullName} profile`}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : profile.fullName ? (
          profile.fullName.charAt(0).toUpperCase()
        ) : (
          "S"
        )}
      </div>
      <h2 className="card-title">{profile.fullName}</h2>
      <p className="card-subtitle">
        {roleLabel} • {profile.department || "Department not provided"}
      </p>

      {successMessage && (
        <div className="alert-box success-box">{successMessage}</div>
      )}

      {isEditing ? (
        <form onSubmit={handleSave} noValidate style={{ textAlign: "left" }}>
          <ImageUpload
            variant="avatar"
            label="Profile Picture"
            value={form.avatar}
            onChange={(url) =>
              setForm((previous) => ({ ...previous, avatar: url }))
            }
            onUploadingChange={setUploading}
          />

          <div className="form-group">
            <label htmlFor="profile-name">Full Name</label>
            <input
              id="profile-name"
              name="fullName"
              type="text"
              className={errors.fullName ? "input-error" : ""}
              value={form.fullName}
              onChange={handleChange}
            />
            {errors.fullName && (
              <span className="field-error">{errors.fullName}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="profile-email">University Email</label>
            <input
              id="profile-email"
              type="email"
              value={email}
              disabled
            />
          </div>

          <div className="form-group">
            <label htmlFor="profile-phone">Phone</label>
            <input
              id="profile-phone"
              name="phone"
              type="tel"
              value={form.phone}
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
              <span className="info-value">{email}</span>
            </div>
            {profile.phone && (
              <div className="info-row">
                <span className="info-label">Phone</span>
                <span className="info-value">{profile.phone}</span>
              </div>
            )}
            <div className="info-row">
              <span className="info-label">Department</span>
              <span className="info-value">
                {profile.department || "Department not provided"}
              </span>
            </div>
            <div className="info-row">
              <span className="info-label">Account Role</span>
              <span className="info-value">{roleLabel}</span>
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
