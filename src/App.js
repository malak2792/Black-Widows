import React, { useState, useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
  Navigate,
  useNavigate,
  useParams,
  useLocation,
} from "react-router-dom";
// استدعاء الصفحات وملف التنسيق
import Register from "./components/Register";
import Login from "./components/Login";
import Profile from "./components/Profile";
import Home from "./components/Home";
import CourseList from "./components/CourseList";
import CourseDetails from "./components/CourseDetails";
import CreateCourse from "./components/CreateCourse";
import UpdateCourse from "./components/UpdateCourse";
import Cart from "./components/Cart";
import { initStorage, getCart, getCourseById } from "./utils/storage";
import "./App.css";

// حط الكورسات والتقييمات التجريبية قبل ما اي صفحه تتعرض
initStorage();

// حسابات تجريبيه جاهزه (طالب + دكتور)
const SEED_USERS = [
  {
    name: "Sara Student",
    email: "student@uni.edu.eg",
    password: "123456",
    role: "Student",
    department: "Computer Science",
  },
  {
    name: "Dr. Omar Salah",
    email: "instructor@uni.edu.eg",
    password: "123456",
    role: "Instructor",
    department: "Computer Science",
  },
];

// تحويل اسم التبويب القديم لمسار (عشان باقي الصفحات تفضل شغاله زي ما هي)
const TAB_PATHS = {
  home: "/",
  courses: "/courses",
  "create-course": "/courses/new",
  cart: "/cart",
  register: "/register",
  login: "/login",
  profile: "/profile",
};

// صفحه تفاصيل الكورس: بنجيب الـ id من اللينك
function CourseDetailsRoute({ user, onDeleted, onCartChange, onNavigate }) {
  const { courseId } = useParams();
  const navigate = useNavigate();
  return (
    <CourseDetails
      courseId={courseId}
      user={user}
      onBack={() => navigate("/courses")}
      onEdit={() => navigate(`/courses/${courseId}/edit`)}
      onDeleted={onDeleted}
      onCartChange={onCartChange}
      onNavigate={onNavigate}
    />
  );
}

// صفحه تعديل الكورس: بنجيب الـ id من اللينك
function UpdateCourseRoute({ user, onDone }) {
  const { courseId } = useParams();
  const navigate = useNavigate();
  return (
    <UpdateCourse
      user={user}
      courseId={courseId}
      onDone={onDone}
      onCancel={() => navigate(`/courses/${courseId}`)}
    />
  );
}

function AppContent() {
  const navigate = useNavigate();
  const location = useLocation();

  // المستخدم الحالي
 const [currentUser, setCurrentUser] = useState(() => {
  try {
    return JSON.parse(localStorage.getItem("currentUser"));
  } catch (error) {
    return null;
  }
});
  // عداد لاعاده رسم عدد السله في الهيدر
  const [, setCartVersion] = useState(0);
  const refreshCart = () => setCartVersion((v) => v + 1);

  // الانتقال بين الصفحات باسم التبويب القديم
  const handleNavigate = (tab) => navigate(TAB_PATHS[tab] || "/");

  // اول ما التطبيق يفتح ضيف الحسابات التجريبيه لو مش موجوده وهات المستخدم المسجل
  useEffect(() => {
    const existingUsers = JSON.parse(localStorage.getItem("users")) || [];
    const mergedUsers = [...existingUsers];
    SEED_USERS.forEach((seed) => {
      const exists = mergedUsers.some(
        (u) => u.email.toLowerCase() === seed.email.toLowerCase()
      );
      if (!exists) mergedUsers.push(seed);
    });
    localStorage.setItem("users", JSON.stringify(mergedUsers));

    const savedUser = localStorage.getItem("currentUser");
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    }
  }, []);

  // عند نجاح الدخول احفظ المستخدم وروح للبروفايل
   const handleLoginSuccess = (user) => {
    // متخزنش الباسورد في جلسه المستخدم
    const { password, ...safeUser } = user;
    setCurrentUser(safeUser);
    localStorage.setItem("currentUser", JSON.stringify(safeUser));
    navigate("/profile");
  };

  // عند الخروج امسح الجلسه وارجع لصفحه الدخول
  const handleLogout = () => {
    localStorage.removeItem("currentUser");
    setCurrentUser(null);
    navigate("/login");
  };

    // تعديل بيانات البروفايل (بيحدث الجلسه وقايمه المستخدمين)
  const handleProfileUpdate = (changes) => {
    const updatedUser = { ...currentUser, ...changes };

    const users = JSON.parse(localStorage.getItem("users")) || [];
    const updatedUsers = users.map((u) =>
      u.email.toLowerCase() === currentUser.email.toLowerCase()
        ? { ...u, ...changes }
        : u
    );

    localStorage.setItem("users", JSON.stringify(updatedUsers));
    localStorage.setItem("currentUser", JSON.stringify(updatedUser));
    setCurrentUser(updatedUser);
  };

  // فتح صفحه تفاصيل كورس
  const handleOpenCourse = (courseId) => navigate(`/courses/${courseId}`);

  // بعد انشاء او تعديل كورس افتح تفاصيله
  const handleCourseSaved = (courseId) => navigate(`/courses/${courseId}`);

  // عدد الكورسات في السله (للطالب بس وللكورسات الموجوده فعلا)
  const cartCount =
    currentUser && currentUser.role !== "Instructor"
      ? getCart(currentUser.email).filter((id) => getCourseById(id)).length
      : 0;

  // الصفحات اللي محتاجه عرض عريض مش في النص
  const path = location.pathname;
  const isWide =
    path === "/" ||
    path === "/courses" ||
    path === "/cart" ||
    (path.startsWith("/courses/") &&
      path !== "/courses/new" &&
      !path.endsWith("/edit"));

  return (
    <div className="app-shell" dir="ltr">
      {/* شريط التنقل العلوي واسم النظام */}
      <header className="top-navbar">
                <div className="brand">
          <span className="brand-logo">★</span>
          <span className="brand-title">
            Course Feedback &amp; Evaluation System
          </span>
        </div>
        <nav className="nav-actions">
          {/* لينكات التنقل بين الصفحات (NavLink بيضيف active لوحده) */}
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-btn ${isActive ? "active" : ""}`}
          >
            Home
          </NavLink>
          <NavLink
            to="/courses"
            className={({ isActive }) => `nav-btn ${isActive ? "active" : ""}`}
          >
            Courses
          </NavLink>
          <NavLink
            to="/cart"
            className={({ isActive }) => `nav-btn ${isActive ? "active" : ""}`}
          >
            Cart ({cartCount})
          </NavLink>
          <NavLink
            to="/register"
            className={({ isActive }) => `nav-btn ${isActive ? "active" : ""}`}
          >
            Register
          </NavLink>
          <NavLink
            to="/login"
            className={({ isActive }) => `nav-btn ${isActive ? "active" : ""}`}
          >
            Login
          </NavLink>
          <NavLink
            to="/profile"
            className={({ isActive }) => `nav-btn ${isActive ? "active" : ""}`}
          >
            Profile
          </NavLink>
        </nav>
      </header>

      {/* مكان عرض الصفحه حسب المسار */}
      <main className={`main-content ${isWide ? "wide" : ""}`}>
        <Routes>
          <Route
            path="/"
            element={
              <Home
                user={currentUser}
                onNavigate={handleNavigate}
                onOpenCourse={handleOpenCourse}
                  onCartChange={refreshCart}
              />
            }
          />
          <Route
            path="/courses"
            element={
              <CourseList
                user={currentUser}
                onOpenCourse={handleOpenCourse}
                onCreateCourse={() => navigate("/courses/new")}
                onCartChange={refreshCart}
                onNavigate={handleNavigate}
              />
            }
          />
          <Route
            path="/courses/new"
            element={
              <CreateCourse
                user={currentUser}
                onDone={handleCourseSaved}
                onCancel={() => navigate("/courses")}
              />
            }
          />
          <Route
            path="/courses/:courseId"
            element={
              <CourseDetailsRoute
                user={currentUser}
                onDeleted={() => {
                  refreshCart();
                  navigate("/courses");
                }}
                onCartChange={refreshCart}
                onNavigate={handleNavigate}
              />
            }
          />
          <Route
            path="/courses/:courseId/edit"
            element={
              <UpdateCourseRoute user={currentUser} onDone={handleCourseSaved} />
            }
          />
          <Route
            path="/cart"
            element={
              <Cart
                user={currentUser}
                onOpenCourse={handleOpenCourse}
                onCartChange={refreshCart}
                onNavigate={handleNavigate}
              />
            }
          />
          <Route
            path="/register"
            element={<Register onSwitchToLogin={() => navigate("/login")} />}
          />
          <Route
            path="/login"
            element={
              <Login
                onLoginSuccess={handleLoginSuccess}
                onSwitchToRegister={() => navigate("/register")}
              />
            }
          />
          <Route
            path="/profile"
            element={
              <Profile
                user={currentUser}
                onLogout={handleLogout}
                onGoToLogin={() => navigate("/login")}
                onGoToRegister={() => navigate("/register")}
                  onUpdateProfile={handleProfileUpdate}
              />
            }
          />
          {/* اي مسار غلط يرجع للرئيسيه */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

// الراوتر لازم يلف التطبيق عشان useNavigate تشتغل جوه AppContent
function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;