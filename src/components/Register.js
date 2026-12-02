import React, { useState, useEffect } from "react";
import { registerUser } from "../utils/storageApi";

// حفظ مؤقت للبيانات المكتوبة (من غير الباسورد)
const DRAFT_KEY = "registerDraft";
const loadDraft = () => {
  try {
    return JSON.parse(sessionStorage.getItem(DRAFT_KEY)) || {};
  } catch (error) {
    return {};
  }
};

function Register({ onSwitchToLogin }) {
  const [draft] = useState(loadDraft);

  const [fullName, setFullName] = useState(draft.fullName || "");
  const [email, setEmail] = useState(draft.email || "");
  const [role, setRole] = useState(draft.role || "Student");
  const [universityId, setUniversityId] = useState(draft.universityId || "");
  const [department, setDepartment] = useState(draft.department || "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");
  const [serverError, setServerError] = useState("");

  // احفظ المكتوب كل ما يتغير
  useEffect(() => {
    sessionStorage.setItem(
      DRAFT_KEY,
      JSON.stringify({ fullName, email, role, universityId, department })
    );
  }, [fullName, email, role, universityId, department]);

  const clearFieldError = (fieldName) => {
    setErrors((prev) => {
      if (!prev[fieldName]) return prev;
      return { ...prev, [fieldName]: "" };
    });
    if (successMessage) {
      setSuccessMessage("");
    }
    if (serverError) {
      setServerError("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMessage("");
    setServerError("");

    const newErrors = {};

    if (!fullName.trim()) {
      newErrors.fullName = "Please enter your full name.";
    }

    if (!email.trim()) {
      newErrors.email = "Please enter your university email.";
    } else if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (!universityId.trim()) {
      newErrors.universityId = "Please enter your university ID.";
    }

    if (!department.trim()) {
      newErrors.department = "Please enter your department.";
    }

    if (!password) {
      newErrors.password = "Please enter a password.";
    } else if (password.length < 6) {
      newErrors.password = "Password must be at least 6 characters.";
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password.";
    } else if (password && password !== confirmPassword) {
      newErrors.confirmPassword =
        "Password and Confirm Password do not match.";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    try {
      await registerUser({
        name: fullName.trim(),
        email: email.trim(),
        role,
        universityId: universityId.trim(),
        department: department.trim(),
        password,
      });

      setErrors({});
      setSuccessMessage("Account created successfully! You can now log in.");
      setFullName("");
      setEmail("");
      setRole("Student");
      setUniversityId("");
      setDepartment("");
      setPassword("");
      setConfirmPassword("");
    } catch (error) {
      if (error.message === "Email already exists") {
        setErrors({ email: "This university email is already registered." });
      } else {
        setServerError(error.message);
      }
    }
  };

  return (
    <div className="auth-card register-card">
      <h2 className="card-title">Create Account</h2>
      <p className="card-subtitle">Course Feedback &amp; Evaluation System</p>

      {successMessage && (
        <div className="alert-box success-box">{successMessage}</div>
      )}
      {serverError && <div className="alert-box error-box">{serverError}</div>}

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="reg-fullname">Full Name</label>
          <input
            id="reg-fullname"
            type="text"
            placeholder="e.g., Sara Ahmed"
            className={errors.fullName ? "input-error" : ""}
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              clearFieldError("fullName");
            }}
          />
          {errors.fullName && (
            <span className="field-error">{errors.fullName}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="reg-email">University Email</label>
          <input
            id="reg-email"
            type="email"
            placeholder="e.g., sara@uni.edu.eg"
            className={errors.email ? "input-error" : ""}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              clearFieldError("email");
            }}
          />
          {errors.email && (
            <span className="field-error">{errors.email}</span>
          )}
        </div>

        <div className="form-row-2">
          <div className="form-group">
            <label htmlFor="reg-role">Role</label>
            <select
              id="reg-role"
              className="form-select"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="Student">Student</option>
              <option value="Instructor">Instructor</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="reg-id">University ID</label>
            <input
              id="reg-id"
              type="text"
              placeholder="e.g., 20230145"
              className={errors.universityId ? "input-error" : ""}
              value={universityId}
              onChange={(e) => {
                setUniversityId(e.target.value);
                clearFieldError("universityId");
              }}
            />
            {errors.universityId && (
              <span className="field-error">{errors.universityId}</span>
            )}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="reg-dept">Department</label>
          <input
            id="reg-dept"
            type="text"
            placeholder="e.g., Computer Science"
            className={errors.department ? "input-error" : ""}
            value={department}
            onChange={(e) => {
              setDepartment(e.target.value);
              clearFieldError("department");
            }}
          />
          {errors.department && (
            <span className="field-error">{errors.department}</span>
          )}
        </div>

        <div className="form-row-2">
          <div className="form-group">
            <label htmlFor="reg-password">Password</label>
            <input
              id="reg-password"
              type="password"
              placeholder="Min 6 characters"
              className={errors.password ? "input-error" : ""}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                clearFieldError("password");
              }}
            />
            {errors.password && (
              <span className="field-error">{errors.password}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="reg-confirm-password">Confirm Password</label>
            <input
              id="reg-confirm-password"
              type="password"
              placeholder="Re-enter password"
              className={errors.confirmPassword ? "input-error" : ""}
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                clearFieldError("confirmPassword");
              }}
            />
            {errors.confirmPassword && (
              <span className="field-error">{errors.confirmPassword}</span>
            )}
          </div>
        </div>

        <button type="submit" className="btn-primary">
          Create Account
        </button>
      </form>

      <p className="switch-text">
        Already have an account?{" "}
        <button type="button" className="link-btn" onClick={onSwitchToLogin}>
          Login here
        </button>
      </p>
    </div>
  );
}

export default Register;