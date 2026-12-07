import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import mongoose from "mongoose";
import User from "./models/User.js";
import Course from "./models/Course.js";
import Enrollment from "./models/Enrollment.js";
import Survey from "./models/Survey.js";
import Feedback from "./models/Feedback.js";
import Profile from "./models/Profile.js";
import { connectDatabase } from "./config/db.js";
import { SEED_COURSES } from "./seedData.js";

const SEED_USERS = [
  { fullName: "Rokaya Student", email: "student@uni.edu.eg", password: "123456", role: "student", department: "Computer Science" },
  { fullName: "Ali Mahmoud", email: "ali@uni.edu.eg", password: "123456", role: "student", department: "Computer Science" },
  { fullName: "Nour Samir", email: "nour@uni.edu.eg", password: "123456", role: "student", department: "Computer Science" },
  { fullName: "Dr. Omar Salah", email: "instructor@uni.edu.eg", password: "123456", role: "instructor", department: "Computer Science" },
  { fullName: "Quality Admin", email: "admin@uni.edu.eg", password: "123456", role: "admin", department: "Quality Assurance" }
];

export default async function seedAll() {
  const users = {};
  for (const seed of SEED_USERS) {
    const password = await bcrypt.hash(seed.password, 10);
    const user = await User.findOneAndUpdate(
      { email: seed.email },
      { email: seed.email, password, role: seed.role },
      { returnDocument: "after", upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    users[seed.email] = user;
    await Profile.updateOne(
      { user: user._id },
      {
        $setOnInsert: {
          user: user._id,
          fullName: seed.fullName,
          department: seed.department,
        },
      },
      { upsert: true, runValidators: true }
    );
  }

  const legacyUsers = await User.collection
    .find({}, { projection: { _id: 1, email: 1, name: 1, fullName: 1, department: 1, image: 1, avatar: 1 } })
    .toArray();
  for (const legacyUser of legacyUsers) {
    const profileExists = await Profile.exists({ user: legacyUser._id });
    if (!profileExists) {
      const fullName = (
        legacyUser.fullName ||
        legacyUser.name ||
        String(legacyUser.email || "User").split("@")[0]
      ).trim();
      await Profile.create({
        user: legacyUser._id,
        fullName: fullName.length < 2 ? `${fullName} User`.trim() : fullName,
        department: legacyUser.department,
        avatar: legacyUser.avatar || legacyUser.image,
      });
    }
  }

  const courses = {};
  for (const item of SEED_COURSES) {
    const course = await Course.findOneAndUpdate(
      { code: item.code },
      item,
      { returnDocument: "after", upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    courses[item.code] = course;
  }

  for (const studentEmail of [
    "student@uni.edu.eg",
    "ali@uni.edu.eg",
    "nour@uni.edu.eg",
  ]) {
    for (const item of SEED_COURSES) {
      await Enrollment.findOneAndUpdate(
        { student: users[studentEmail]._id, course: courses[item.code]._id },
        { student: users[studentEmail]._id, course: courses[item.code]._id },
        { upsert: true, setDefaultsOnInsert: true }
      );
    }
  }

  for (const item of SEED_COURSES) {
    const course = courses[item.code];
    await Survey.findOneAndUpdate(
      { course: course._id, title: "Course Feedback Survey" },
      {
        course: course._id,
        title: "Course Feedback Survey",
        active: true,
        questions: [
          { text: "The course materials were clear.", required: true },
          { text: "The instructor explained the topics effectively.", required: true },
          { text: "The course workload was appropriate.", required: true },
        ],
      },
      { returnDocument: "after", upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
  }

  const students = [
    { email: "student@uni.edu.eg", ratings: [5, 4, 4, 5, 4, 4] },
    { email: "ali@uni.edu.eg", ratings: [4, 3, 3, 4, 5, 3] },
    { email: "nour@uni.edu.eg", ratings: [5, 4, 4, 3, 4, 5] },
  ];
  const comments = [
    "Clear explanations and useful examples.",
    "The course was engaging and well organized.",
    "More practical exercises would be helpful.",
  ];

  for (let studentIndex = 0; studentIndex < students.length; studentIndex += 1) {
    const student = students[studentIndex];
    const codes = Object.keys(courses);
    for (let courseIndex = 0; courseIndex < codes.length; courseIndex += 1) {
      const code = codes[courseIndex];
      const course = courses[code];
      const survey = await Survey.findOne({
        course: course._id,
        title: "Course Feedback Survey",
      });
      await Feedback.findOneAndUpdate(
        { student: users[student.email]._id, course: course._id },
        {
          student: users[student.email]._id,
          course: course._id,
          survey: survey._id,
          rating: student.ratings[courseIndex],
          comment: comments[(studentIndex + courseIndex) % comments.length],
          anonymous: true,
          answers: [],
        },
        { returnDocument: "after", upsert: true, runValidators: true, setDefaultsOnInsert: true }
      );
    }
  }

  const courseStats = await Feedback.countDocuments();
  console.log(`Demo users, enrollments, surveys and feedback are ready (${courseStats} submissions).`);
}

if (process.argv[1] && process.argv[1].endsWith("seed.js")) {
  dotenv.config();
  connectDatabase()
    .then(seedAll)
    .then(() => mongoose.disconnect())
    .then(() => console.log("Seed completed successfully"))
    .catch((error) => {
      console.error("Seed failed:", error.message);
      process.exit(1);
    });
}