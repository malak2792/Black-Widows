import React, { useState } from "react";
// تسجيل الدخول
function Login({ onLoginSuccess, onSwitchToRegister }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  // رساله غلط لو البيانات مش مظبوطه
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    // منع تحديث الصفحه

    // اتاكد ان الايميل والباسورد مش فاضيين
    if (!email.trim() || !password.trim()) {
      setError("Please enter both your university email and password.");
      return;
    }

    // هات الحسابات المتسجله ودور علي حساب مطابق
    const users = JSON.parse(localStorage.getItem("users")) || [];
    const matchedUser = users.find(
      (u) =>
        u.email.toLowerCase() === email.trim().toLowerCase() &&
        u.password === password
    );

    // لو مفيش حساب مطابق طلع رساله خطا
    if (!matchedUser) {
      setError("Invalid email or password. Try the demo account below.");
      return;
    }

    // امسح الخطا وادخل علي البروفايل
    setError("");
    onLoginSuccess(matchedUser);
  };

  return (
    <div className="auth-card">
      <h2 className="card-title">Welcome Back</h2>
      <p className="card-subtitle">
        Login to Course Feedback &amp; Evaluation System
      </p>

      {/* صندوق رساله الخطا */}
      {error && <div className="alert-box error-box">{error}</div>}

      <form onSubmit={handleSubmit}>
        {/* ايميل الجامعه */}
        <div className="form-group">
          <label htmlFor="login-email">University Email</label>
          <input
            id="login-email"
            type="email"
            placeholder="e.g. sara@uni.edu.eg"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        {/* كلمه المرور */}
        <div className="form-group">
          <label htmlFor="login-password">Password</label>
          <input
            id="login-password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        {/* زرار تسجيل الدخول */}
        <button type="submit" className="btn-primary">
          Login
        </button>
      </form>

      {/* حساب تجريبي للتجربه السريعه */}
      <div className="demo-box">
        Demo account: <strong>student@uni.edu.eg</strong> /{" "}
        <strong>123456</strong>
      </div>

      {/* انتقال لصفحه انشاء حساب */}
      <p className="switch-text">
        Don&apos;t have an account?{" "}
        <button
          type="button"
          className="link-btn"
          onClick={onSwitchToRegister}
        >
          Create an account
        </button>
      </p>
    </div>
  );
}

export default Login;