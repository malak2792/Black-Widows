// الملف ده مسؤول عن قراءة وكتابة كل البيانات في localStorage
// في Week 3 هنبدل الدوال دي بطلبات fetch للـ API من غير ما نغير باقي الصفحات

const COURSES_KEY = "courses";
const REVIEWS_KEY = "reviews";

// كورسات تجريبية بتظهر اول ما المشروع يشتغل
const SEED_COURSES = [
  {
    id: "c1",
    code: "CS307",
    title: "Database",
    instructor: "Dr. Hattem Moharem",
    department: "Computer Science",
    description:
      "Relational database design, SQL queries, normalization, transactions and an introduction to NoSQL databases.",
    image: "",
  },
  {
    id: "c2",
    code: "CS305",
    title: "Algorithm",
    instructor: "Dr. Rasha Shaheen",
    department: "Computer Science",
    description:
      "Design and analysis of algorithms: complexity, sorting, divide and conquer, greedy methods and dynamic programming.",
    image: "",
  },
  {
    id: "c3",
    code: "CS309",
    title: "Systems",
    instructor: "Dr. Hassan Ayad",
    department: "Computer Science",
    description:
      "Fundamentals of computer systems: architecture, operating system concepts, processes, memory management and system design.",
    image: "",
  },
  {
    id: "c4",
    code: "CS304",
    title: "Graphics",
    instructor: "Dr. Mohamed El-Gayar",
    department: "Computer Science",
    description:
      "Computer graphics basics: drawing algorithms for lines and circles, attributes of primitives, 2D transformations and clipping.",
    image: "",
  },
  {
    id: "c5",
    code: "CS302",
    title: "Logic Gates",
    instructor: "Dr. Sameh Ahmed",
    department: "Computer Science",
    description:
      "Digital logic fundamentals: logic gates, combinational and sequential circuits, flip-flops and basic computer design.",
    image: "",
  },
  {
    id: "c6",
    code: "MT305",
    title: "Boolean Algebra",
    instructor: "Dr. Tarek",
    department: "Mathematics",
    description:
      "Boolean algebra laws, truth tables, simplification of expressions, Karnaugh maps and applications in digital logic.",
    image: "",
  },
];

// تقييمات تجريبية: كل مادة ليها تقييمين متوسطهم هو النجوم المطلوبة
// c1 = 3 نجوم (4 و 2) | c2 = 1 (1 و 1) | c3 = 1 (1 و 1)
// c4 = 3 نجوم (4 و 2) | c5 = 4 (5 و 3) | c6 = 3 (3 و 3)
const SEED_REVIEWS = [
  {
    id: "r1",
    courseId: "c1",
    userEmail: "ali@uni.edu.eg",
    userName: "Ali Mahmoud",
    rating: 4,
    comment: "Good explanation of SQL and normalization.",
    anonymous: false,
    createdAt: "2026-11-10T10:00:00.000Z",
  },
  {
    id: "r2",
    courseId: "c1",
    userEmail: "nour@uni.edu.eg",
    userName: "Nour Samir",
    rating: 2,
    comment: "Interesting topics but the lab sessions were too fast.",
    anonymous: true,
    createdAt: "2026-11-12T12:30:00.000Z",
  },
  {
    id: "r3",
    courseId: "c2",
    userEmail: "ali@uni.edu.eg",
    userName: "Ali Mahmoud",
    rating: 1,
    comment: "Very difficult and the pace was too fast.",
    anonymous: false,
    createdAt: "2026-11-13T09:15:00.000Z",
  },
  {
    id: "r4",
    courseId: "c2",
    userEmail: "nour@uni.edu.eg",
    userName: "Nour Samir",
    rating: 1,
    comment: "Hard to follow, it needs more worked examples.",
    anonymous: true,
    createdAt: "2026-11-14T11:00:00.000Z",
  },
  {
    id: "r5",
    courseId: "c3",
    userEmail: "ali@uni.edu.eg",
    userName: "Ali Mahmoud",
    rating: 1,
    comment: "The material was unclear and poorly organized.",
    anonymous: false,
    createdAt: "2026-11-15T10:20:00.000Z",
  },
  {
    id: "r6",
    courseId: "c3",
    userEmail: "nour@uni.edu.eg",
    userName: "Nour Samir",
    rating: 1,
    comment: "Too much content with not enough practice.",
    anonymous: true,
    createdAt: "2026-11-16T13:40:00.000Z",
  },
  {
    id: "r7",
    courseId: "c4",
    userEmail: "ali@uni.edu.eg",
    userName: "Ali Mahmoud",
    rating: 4,
    comment: "Good practical examples of drawing algorithms.",
    anonymous: false,
    createdAt: "2026-11-17T09:30:00.000Z",
  },
  {
    id: "r8",
    courseId: "c4",
    userEmail: "nour@uni.edu.eg",
    userName: "Nour Samir",
    rating: 2,
    comment: "Lectures were slow and the slides were hard to read.",
    anonymous: true,
    createdAt: "2026-11-18T14:10:00.000Z",
  },
  {
    id: "r9",
    courseId: "c5",
    userEmail: "ali@uni.edu.eg",
    userName: "Ali Mahmoud",
    rating: 5,
    comment: "Very clear explanation of gates and circuits.",
    anonymous: false,
    createdAt: "2026-11-19T10:45:00.000Z",
  },
  {
    id: "r10",
    courseId: "c5",
    userEmail: "nour@uni.edu.eg",
    userName: "Nour Samir",
    rating: 3,
    comment: "Good course, but the exercises were too long.",
    anonymous: true,
    createdAt: "2026-11-20T15:45:00.000Z",
  },
  {
    id: "r11",
    courseId: "c6",
    userEmail: "ali@uni.edu.eg",
    userName: "Ali Mahmoud",
    rating: 3,
    comment: "Useful content, average delivery.",
    anonymous: false,
    createdAt: "2026-11-21T09:00:00.000Z",
  },
  {
    id: "r12",
    courseId: "c6",
    userEmail: "nour@uni.edu.eg",
    userName: "Nour Samir",
    rating: 3,
    comment: "Fine overall, it needs more examples.",
    anonymous: true,
    createdAt: "2026-11-22T12:15:00.000Z",
  },
];

// غيّري الرقم ده كل ما تعدّلي SEED_COURSES او SEED_REVIEWS عشان التعديل يظهر في المتصفح
const SEED_VERSION = "2";
const SEED_VERSION_KEY = "seedVersion";

// قراءة JSON من localStorage بشكل امن
const readJSON = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    return fallback;
  }
};

// اول مرة (او لما الرقم يتغير): حط البيانات التجريبية
export const initStorage = () => {
  const needsReseed = localStorage.getItem(SEED_VERSION_KEY) !== SEED_VERSION;

  if (needsReseed || !localStorage.getItem(COURSES_KEY)) {
    localStorage.setItem(COURSES_KEY, JSON.stringify(SEED_COURSES));
  }
  if (needsReseed || !localStorage.getItem(REVIEWS_KEY)) {
    localStorage.setItem(REVIEWS_KEY, JSON.stringify(SEED_REVIEWS));
  }

  // السلات القديمه كانت بتشاور على كورسات قديمه فامسحها
  if (needsReseed) {
    Object.keys(localStorage)
      .filter((key) => key.startsWith("cart_"))
      .forEach((key) => localStorage.removeItem(key));
  }

  localStorage.setItem(SEED_VERSION_KEY, SEED_VERSION);
};

// ---------- الكورسات ----------
export const getCourses = () => readJSON(COURSES_KEY, []);

export const saveCourses = (courses) =>
  localStorage.setItem(COURSES_KEY, JSON.stringify(courses));

export const getCourseById = (id) => getCourses().find((c) => c.id === id);

// ---------- التقييمات ----------
export const getReviews = () => readJSON(REVIEWS_KEY, []);

export const saveReviews = (reviews) =>
  localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews));

export const getReviewsByCourse = (courseId) =>
  getReviews().filter((r) => r.courseId === courseId);

// متوسط التقييم وعدد التقييمات لكورس معين
export const getCourseStats = (courseId) => {
  const list = getReviewsByCourse(courseId);
  if (list.length === 0) return { average: 0, count: 0 };
  const sum = list.reduce((total, r) => total + r.rating, 0);
  return { average: sum / list.length, count: list.length };
};

// ---------- السله (Cart) لكل مستخدم ----------
const cartKey = (email) => `cart_${email.toLowerCase()}`;

export const getCart = (email) => readJSON(cartKey(email), []);

export const saveCart = (email, courseIds) =>
  localStorage.setItem(cartKey(email), JSON.stringify(courseIds));

// ---------- ID جديد لاي سجل ----------
export const generateId = (prefix) =>
  `${prefix}_${Date.now()}_${Math.floor(Math.random() * 1000)}`;