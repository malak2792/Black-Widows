import bcrypt from "bcryptjs";
import User from "./models/User.js";
import Course from "./models/Course.js";
import Review from "./models/Review.js";
import { SEED_COURSES, SEED_REVIEWS } from "./seedData.js";

const SEED_USERS = [
  { name: "Sara Student", email: "student@uni.edu.eg", password: "123456", role: "Student", department: "Computer Science" },
  { name: "Dr. Omar Salah", email: "instructor@uni.edu.eg", password: "123456", role: "Instructor", department: "Computer Science" }
];

// الدكتور التجريبي هو صاحب كورسات الـ seed (عشان يقدر يعدلها ويشوفها في الـ Dashboard)
const DEMO_INSTRUCTOR_EMAIL = SEED_USERS.find((u) => u.role === "Instructor").email;

export default async function seedAll() {
  // 1. المستخدمين
  for (const seed of SEED_USERS) {
    const exists = await User.findOne({ email: seed.email });
    if (!exists) {
      await User.create({ ...seed, password: await bcrypt.hash(seed.password, 10) });
    }
  }

  // 2. الكورسات والتقييمات (مرة واحدة لو الداتا بيز فاضية)
  if ((await Course.countDocuments()) === 0) {
    const idMap = {}; // كود الكورس -> الـ id الحقيقي

    for (const item of SEED_COURSES) {
      const course = await Course.create({ ...item, createdBy: DEMO_INSTRUCTOR_EMAIL });
      idMap[item.code] = course._id.toString();
    }

    for (const { courseId, createdAt, ...rest } of SEED_REVIEWS) {
      const realId = idMap[courseId]; // courseId هنا هو كود الكورس
      if (!realId) continue;
      await Review.create({
        ...rest,
        courseId: realId,
        createdAt: new Date(createdAt)
      });
    }
  }

  // 3. كورسات الـ seed اللي اتعملت قبل كده من غير createdBy: انسبها للدكتور التجريبي
  await Course.updateMany(
    {
      code: { $in: SEED_COURSES.map((c) => c.code) },
      $or: [{ createdBy: "" }, { createdBy: { $exists: false } }],
    },
    { createdBy: DEMO_INSTRUCTOR_EMAIL }
  );
}