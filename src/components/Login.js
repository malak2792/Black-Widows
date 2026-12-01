import React, { useState } from "react";

function Login({ onLoginSuccess, onSwitchToRegister }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setAuthError("");

    const newErrors = {};

    if (!email.trim()) {
      newErrors.email = "Please enter your university email.";
    }

    if (!password.trim()) {
      newErrors.password = "Please enter your password.";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    const users = JSON.parse(localStorage.getItem("users")) || [];
    const matchedUser = users.find(
      (u) =>
        u.email.toLowerCase() === email.trim().toLowerCase() &&
        u.password === password
    );

    if (!matchedUser) {
      setAuthError("Invalid email or password. Try the demo account below.");
      return;
    }

    setErrors({});
    setAuthError("");
    onLoginSuccess(matchedUser);
  };

  return (
    <div className="auth-card">
      <h2 className="card-title">Welcome Back</h2>
      <p className="card-subtitle">
        Login to Course Feedback &amp; Evaluation System
      </p>

      {authError && <div className="alert-box error-box">{authError}</div>}

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="login-email">University Email</label>
          <input
            id="login-email"
            type="email"
            placeholder="e.g. sara@uni.edu.eg"
            className={errors.email ? "input-error" : ""}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) {
                setErrors((prev) => ({ ...prev, email: "" }));
              }
              if (authError) {
                setAuthError("");
              }
            }}
          />
          {errors.email && (
            <span className="field-error">{errors.email}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="login-password">Password</label>
          <input
            id="login-password"
            type="password"
            placeholder="Enter your password"
            className={errors.password ? "input-error" : ""}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errors.password) {
                setErrors((prev) => ({ ...prev, password: "" }));
              }
              if (authError) {
                setAuthError("");
              }
            }}
          />
          {errors.password && (
            <span className="field-error">{errors.password}</span>
          )}
        </div>

        <button type="submit" className="btn-primary">
          Login
        </button>
      </form>

      <div className="demo-box">
        Demo account: <strong>student@uni.edu.eg</strong> /{" "}
        <strong>123456</strong>
      </div>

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