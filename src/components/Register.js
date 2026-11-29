import React, { useState } from "react";
// انشاء حساب جديد
function Register({ onSwitchToLogin }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Student");
  // دور المستخدم (طالب أو محاضر)
  const [universityId, setUniversityId] = useState("");
  const [department, setDepartment] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    // تحقق من المدخلات
    // trim تشيل مسافات
    if (
      !fullName.trim() ||
      !email.trim() ||
      !universityId.trim() ||
      !department.trim() ||
      !password ||
      !confirmPassword
    ) {
      setIsError(true);
      setMessage("Please fill in all required fields.");
      return;
    }

    // لا تقل عن 6 حروف
    if (password.length < 6) {
      setIsError(true);
      setMessage("Password must be at least 6 characters.");
      return;
    }

    // هي و التاكيد نفس الحاجه
    if (password !== confirmPassword) {
      setIsError(true);
      setMessage("Password and Confirm Password do not match.");
      return;
    }

    // هشوف اللي مدخلين قبل كده عشان اتجنب الاعاده
    const users = JSON.parse(localStorage.getItem("users")) || [];
    const userExists = users.some(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase()
    );

    if (userExists) {
      setIsError(true);
      setMessage("This university email is already registered.");
      return;
    }

    // شخص جديد
    const newUser = {
      name: fullName.trim(),
      email: email.trim(),
      role,
      universityId: universityId.trim(),
      department: department.trim(),
      password,
    };

    users.push(newUser);
    localStorage.setItem("users", JSON.stringify(users));

    setIsError(false);
    setMessage("Account created successfully! You can now log in.");
    setFullName("");
    setEmail("");
    setRole("Student");
    setUniversityId("");
    setDepartment("");
    setPassword("");
    setConfirmPassword("");
  };

  return (
    <div className="auth-card register-card">
      <h2 className="card-title">Create Account</h2>
      <p className="card-subtitle">
        Course Feedback &amp; Evaluation System
      </p>

      {/* صندوق تنبيه احمر لو غلط اخضر لو صح */}
      {message && (
        <div className={`alert-box ${isError ? "error-box" : "success-box"}`}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="reg-fullname">Full Name</label>
          <input
            id="reg-fullname"
            type="text"
            placeholder="e.g., Sara Ahmed"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
        </div>

        {/* ايميل جامعي و الاسم */}
        <div className="form-group">
          <label htmlFor="reg-email">University Email</label>
          <input
            id="reg-email"
            type="email"
            placeholder="e.g., sara@uni.edu.eg"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        {/* اختيار الدور والرقم الجامعي */}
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
              value={universityId}
              onChange={(e) => setUniversityId(e.target.value)}
            />
          </div>
        </div>

        {/* اختيار القسم */}
        <div className="form-group">
          <label htmlFor="reg-dept">Department</label>
          <input
            id="reg-dept"
            type="text"
            placeholder="e.g., Computer Science"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
          />
        </div>

        {/* كلمة المرور وتاكيد كلمه المرور */}
        <div className="form-row-2">
          <div className="form-group">
            <label htmlFor="reg-password">Password</label>
            <input
              id="reg-password"
              type="password"
              placeholder="Min 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-confirm-password">Confirm Password</label>
            <input
              id="reg-confirm-password"
              type="password"
              placeholder="Re-enter password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
        </div>

        {/* زرار انشاء الحساب */}
        <button type="submit" className="btn-primary">
          Create Account
        </button>
      </form>

      {/* انتقال ل شاشه تسجيل الدخول */}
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