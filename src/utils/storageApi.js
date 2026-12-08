import api from "./api";

const request = async (method, path, body) => {
  const response =
    method === "get"
      ? await api.get(path)
      : await api[method](path, body);
  return response.data.data;
};

// ---------- المستخدمين ----------
export const registerUser = (user) =>
  request("post", "/auth/register", user);

export const loginUser = (email, password) =>
  request("post", "/auth/login", { email, password });

export const getProfile = async () => {
  const data = await request("get", "/profile/me");
  return data.profile;
};

export const updateProfile = (changes) =>
  request("put", "/profile/me", changes).then((data) => data.profile);

// ---------- الكورسات ----------
export const getCourses = async () => {
  const data = await request("get", "/courses");
  return data.courses || [];
};

export const getCourseById = async (id) => {
  try {
    const data = await request("get", `/courses/${id}`);
    return data.course || null;
  } catch (error) {
    if (error.response?.status === 404) return null;
    throw error;
  }
};

export const createCourse = (course) =>
  request("post", "/courses", course).then((data) => data.course);

export const updateCourse = (id, course) =>
  request("put", `/courses/${id}`, course).then((data) => data.course);

export const deleteCourse = (id) =>
  api.delete(`/courses/${id}`);

// ---------- التقييمات ----------
export const getReviews = async () => {
  try {
    const data = await request("get", "/reviews/summary");
    return data.reviews || [];
  } catch {
    return [];
  }
};

export const getReviewsByCourse = async (courseId) => {
  const data = await request("get", `/courses/${courseId}/reviews`);
  return data.reviews || [];
};

export const addReview = (courseId, review) =>
  request("post", `/courses/${courseId}/reviews`, review).then((data) => data.review);

export const deleteReview = (reviewId) =>
  api.delete(`/reviews/${reviewId}`);

export const getMyReview = async (courseId) => {
  const data = await request("get", `/my-review/${courseId}`);
  return data.review;
};

export const deleteMyReview = (courseId) =>
  api.delete(`/my-review/${courseId}`);

// حساب المتوسط من قايمة تقييمات جاهزه (من غير طلبات)
export const calcStats = (reviews) => {
  if (reviews.length === 0) return { average: 0, count: 0 };
  const sum = reviews.reduce((total, r) => total + r.rating, 0);
  return { average: sum / reviews.length, count: reviews.length };
};

// ---------- السله ----------
export const getCart = async () => {
  try {
    const data = await request("get", "/cart");
    return (data.courseIds || []).map((course) =>
      typeof course === "string" ? course : course.id
    );
  } catch {
    return [];
  }
};

export const saveCart = (email, courseIds) =>
  request("put", "/cart", { courseIds });

export const getCourseStats = async () => {
  const data = await request("get", "/stats/courses");
  return data.stats || [];
};