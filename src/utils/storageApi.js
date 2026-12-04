import { API_URL } from "./api";

// دالة واحدة لكل الطلبات: بترجع الداتا او ترمي خطأ برسالة مفهومه
const request = async (path, options = {}) => {
  // ايميل المستخدم الحالي بيتبعت مع كل طلب عشان الباك يتأكد من الرول
  let email = "";
  try {
    const stored = JSON.parse(localStorage.getItem("currentUser"));
    email = stored && stored.email ? stored.email : "";
  } catch (error) {
    email = "";
  }

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      headers: {
        "Content-Type": "application/json",
        ...(email ? { "x-user-email": email } : {}),
      },
      ...options,
    });
  } catch (error) {
    throw new Error("Cannot reach the server. Is the backend running?");
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 413) throw new Error("The image is too large.");
    throw new Error(data.message || "Request failed");
  }
  return data;
};

// ---------- المستخدمين ----------
export const registerUser = (user) =>
  request("/auth/register", { method: "POST", body: JSON.stringify(user) });

export const loginUser = (email, password) =>
  request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

export const updateProfile = (email, changes) =>
  request(`/users/${encodeURIComponent(email)}`, {
    method: "PUT",
    body: JSON.stringify(changes),
  });

// ---------- الكورسات ----------
export const getCourses = () => request("/courses");

export const getCourseById = (id) => request(`/courses/${id}`).catch(() => null);

export const createCourse = (course) =>
  request("/courses", { method: "POST", body: JSON.stringify(course) });

export const updateCourse = (id, course) =>
  request(`/courses/${id}`, { method: "PUT", body: JSON.stringify(course) });

export const deleteCourse = (id) =>
  request(`/courses/${id}`, { method: "DELETE" });

// ---------- التقييمات ----------
export const getReviews = () => request("/reviews");

export const getReviewsByCourse = (courseId) =>
  request(`/courses/${courseId}/reviews`);

export const addReview = (courseId, review) =>
  request(`/courses/${courseId}/reviews`, {
    method: "POST",
    body: JSON.stringify(review),
  });

export const deleteReview = (reviewId) =>
  request(`/reviews/${reviewId}`, { method: "DELETE" });

// تعديل تقييم (rating / comment / anonymous) - صاحب التقييم بس
export const updateReview = (reviewId, changes) =>
  request(`/reviews/${reviewId}`, {
    method: "PUT",
    body: JSON.stringify(changes),
  });

// حساب المتوسط من قايمة تقييمات جاهزه (من غير طلبات)
export const calcStats = (reviews) => {
  if (reviews.length === 0) return { average: 0, count: 0 };
  const sum = reviews.reduce((total, r) => total + r.rating, 0);
  return { average: sum / reviews.length, count: reviews.length };
};

// ---------- السله ----------
export const getCart = (email) => request(`/cart/${encodeURIComponent(email)}`);

export const saveCart = (email, courseIds) =>
  request(`/cart/${encodeURIComponent(email)}`, {
    method: "PUT",
    body: JSON.stringify({ courseIds }),
  });