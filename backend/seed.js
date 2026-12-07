import bcrypt from "bcryptjs";
import User from "./models/User.js";
import Course from "./models/Course.js";
import Review from "./models/Review.js";
import { SEED_COURSES, SEED_REVIEWS } from "./seedData.js";

const SEED_USERS = [
  { name: "Sara Student", email: "student@uni.edu.eg", password: "123456", role: "student", department: "Computer Science" },
  { name: "Dr. Omar Salah", email: "instructor@uni.edu.eg", password: "123456", role: "instructor", department: "Computer Science" }
];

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
      const course = await Course.create(item);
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
}