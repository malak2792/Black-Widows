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
import Register from "./components/Register";
import Login from "./components/Login";
import Profile from "./components/Profile";
import Home from "./components/Home";
import CourseList from "./components/CourseList";
import CourseDetails from "./components/CourseDetails";
import CreateCourse from "./components/CreateCourse";
import UpdateCourse from "./components/UpdateCourse";
import Cart from "./components/Cart";
import ResultsDashboard from "./components/ResultsDashboard";
import { getCart, updateProfile } from "./utils/storageApi";
import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import { isInstructor, isStudent } from "./utils/roles";
import "./App.css";

// تحويل اسم التبويب القديم لمسار
const TAB_PATHS = {
  home: "/",
  courses: "/courses",
  "create-course": "/courses/new",
  cart: "/cart",
  register: "/register",
  login: "/login",
  profile: "/profile",
  results: "/results",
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

// حماية الصفحات: الدكتور بس يدخلها، غيره يتحول لصفحة الكورسات
function InstructorRoute({ user, children }) {
  if (!user || !isInstructor(user)) {
    return <Navigate to="/courses" replace />;
  }
  return children;
}

function AppContent() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user: currentUser, login, logout, updateUser } = useAuth();

  // عدد الكورسات في السله (بيتجاب من الباك)
  const [cartCount, setCartCount] = useState(0);
  const [cartVersion, setCartVersion] = useState(0);
  const refreshCart = () => setCartVersion((v) => v + 1);

  useEffect(() => {
    if (!currentUser || isInstructor(currentUser)) {
      setCartCount(0);
      return;
    }
    getCart(currentUser.email)
      .then((ids) => setCartCount(ids.length))
      .catch(() => setCartCount(0));
  }, [currentUser, cartVersion]);

  const handleNavigate = (tab) => navigate(TAB_PATHS[tab] || "/");

  // عند نجاح الدخول احفظ المستخدم وروح للبروفايل
  const handleLoginSuccess = async (payload) => {
    await login(payload);
    navigate("/profile");
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // تعديل البروفايل: لو فشل بيرمي الخطأ والبروفايل بيعرضه
  const handleProfileUpdate = async (changes) => {
    const profile = await updateProfile(changes);
    updateUser(profile);
    return profile;
  };

  const handleOpenCourse = (courseId) => navigate(`/courses/${courseId}`);
  const handleCourseSaved = (courseId) => navigate(`/courses/${courseId}`);

  const path = location.pathname;
  const isWide =
    path === "/" ||
    path === "/courses" ||
    path === "/cart" ||
    path === "/results" ||
    (path.startsWith("/courses/") &&
      path !== "/courses/new" &&
      !path.endsWith("/edit"));

  return (
    <div className="app-shell" dir="ltr">
      <header className="top-navbar">
        <div className="brand">
          <span className="brand-logo">★</span>
          <span className="brand-title">
            Course Feedback &amp; Evaluation System
          </span>
        </div>
        <nav className="nav-actions">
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

          {/* نتائج التقييمات تظهر للمدرسين والأدمن بس */}
          {isInstructor(currentUser) && (
            <NavLink
              to="/results"
              className={({ isActive }) =>
                `nav-btn ${isActive ? "active" : ""}`
              }
            >
              Results
            </NavLink>
          )}

          {/* السله تظهر للزائر والطالب */}
          {(!currentUser || isStudent(currentUser)) && (
            <NavLink
              to="/cart"
              className={({ isActive }) =>
                `nav-btn ${isActive ? "active" : ""}`
              }
            >
              Cart ({cartCount})
            </NavLink>
          )}

          {/* Register و Login يظهروا للزائر بس قبل اللوج إن */}
          {!currentUser && (
            <>
              <NavLink
                to="/register"
                className={({ isActive }) =>
                  `nav-btn ${isActive ? "active" : ""}`
                }
              >
                Register
              </NavLink>
              <NavLink
                to="/login"
                className={({ isActive }) =>
                  `nav-btn ${isActive ? "active" : ""}`
                }
              >
                Login
              </NavLink>
            </>
          )}

          {/* البروفايل يظهر بعد اللوج إن بس */}
          {currentUser && (
            <NavLink
              to="/profile"
              className={({ isActive }) =>
                `nav-btn ${isActive ? "active" : ""}`
              }
            >
              Profile
            </NavLink>
          )}
        </nav>
      </header>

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
              <InstructorRoute user={currentUser}>
                <CreateCourse
                  user={currentUser}
                  onDone={handleCourseSaved}
                  onCancel={() => navigate("/courses")}
                />
              </InstructorRoute>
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
              <InstructorRoute user={currentUser}>
                <UpdateCourseRoute
                  user={currentUser}
                  onDone={handleCourseSaved}
                />
              </InstructorRoute>
            }
          />
          <Route
            path="/cart"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <Cart
                  user={currentUser}
                  onOpenCourse={handleOpenCourse}
                  onCartChange={refreshCart}
                  onNavigate={handleNavigate}
                />
              </ProtectedRoute>
            }
          />
          <Route
            path="/results"
            element={
              <ProtectedRoute allowedRoles={["instructor", "admin"]}>
                <ResultsDashboard />
              </ProtectedRoute>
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
              <ProtectedRoute>
                <Profile
                  user={currentUser}
                  onLogout={handleLogout}
                  onGoToLogin={() => navigate("/login")}
                  onGoToRegister={() => navigate("/register")}
                  onUpdateProfile={handleProfileUpdate}
                />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;