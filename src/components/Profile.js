import React from "react";
// صفحه الملف الشخصي
function Profile({ user, onLogout, onGoToLogin, onGoToRegister }) {
  // لو مفيش حد مسجل دخول اعرض كارت التنبيه وزراير الدخول والتسجيل
  if (!user) {
    return (
      <div className="auth-card profile-empty-card">
        <h2 className="card-title">Profile Access</h2>
        <p className="card-subtitle">
          Please login or create an account first to view your profile.
        </p>

        {/* زرارين للانتقال لصفحه الدخول او انشاء حساب */}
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

  return (
    <div className="auth-card profile-card">
      {/* دايره الافاتار بتاخد اول حرف كابيتال من الاسم */}
      <div className="avatar-circle">
        {user.name ? user.name.charAt(0).toUpperCase() : "S"}
      </div>
      {/* الاسم والدور والقسم */}
      <h2 className="card-title">{user.name}</h2>
      <p className="card-subtitle">
        {user.role || "Student"} • {user.department || "Computer Science"}
      </p>

      {/* تفاصيل بيانات المستخدم */}
      <div className="profile-info">
        <div className="info-row">
          <span className="info-label">University Email</span>
          <span className="info-value">{user.email}</span>
        </div>
        {/* يظهر الرقم الجامعي لو موجود */}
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

      {/* زرار تسجيل الخروج */}
      <button type="button" className="btn-logout" onClick={onLogout}>
        Logout
      </button>
    </div>
  );
}

export default Profile;