import express from "express";
import mongoose from "mongoose";
import Course from "../models/Course.js";
import Review from "../models/Review.js";
import Cart from "../models/Cart.js";
import User from "../models/User.js";

const router = express.Router();

const COURSE_FIELDS = ["code", "title", "instructor", "department", "description", "image", "createdBy"];
const pick = (body, fields) =>
  fields.reduce((obj, f) => (body[f] !== undefined ? { ...obj, [f]: body[f] } : obj), {});

const handleError = (error, res) => {
  if (error.code === 11000) return res.status(409).json({ message: "Course code already exists" });
  if (error.name === "ValidationError") return res.status(400).json({ message: "Invalid data" });
  res.status(500).json({ message: "Server error" });
};

// الدكتور بس: بنقرا ايميل اليوزر من الهيدر ونتأكد من الرول في الداتابيز
const requireInstructor = async (req, res, next) => {
  try {
    const email = String(req.header("x-user-email") || "").trim();
    if (!email) return res.status(401).json({ message: "Please login first" });

    // collation عشان المقارنه تتجاهل حاله الحروف
    const user = await User.findOne({ email }).collation({ locale: "en", strength: 2 });
    if (!user || user.role !== "Instructor") {
      return res.status(403).json({ message: "Only instructors can manage courses" });
    }
    next();
  } catch (e) { handleError(e, res); }
};

// ---------- الكورسات ----------
router.get("/courses", async (req, res) => {
  try {
    res.json(await Course.find());
  } catch (e) { handleError(e, res); }
});

router.get("/courses/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Course not found" });
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });
    res.json(course);
  } catch (e) { handleError(e, res); }
});

router.post("/courses", requireInstructor, async (req, res) => {
  try {
    const course = await Course.create(pick(req.body, COURSE_FIELDS));
    res.status(201).json(course);
  } catch (e) { handleError(e, res); }
});

router.put("/courses/:id", requireInstructor, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Course not found" });
    const course = await Course.findByIdAndUpdate(
      req.params.id,
      pick(req.body, COURSE_FIELDS),
      { new: true, runValidators: true }
    );
    if (!course) return res.status(404).json({ message: "Course not found" });
    res.json(course);
  } catch (e) { handleError(e, res); }
});

router.delete("/courses/:id", requireInstructor, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Course not found" });
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });
    // امسح تقييمات الكورس وشيله من كل السلات
    await Review.deleteMany({ courseId: req.params.id });
    await Cart.updateMany({}, { $pull: { courseIds: req.params.id } });
    res.json({ message: "Course deleted" });
  } catch (e) { handleError(e, res); }
});

// ---------- التقييمات ----------
router.get("/reviews", async (req, res) => {
  try {
    res.json(await Review.find());
  } catch (e) { handleError(e, res); }
});

router.get("/courses/:id/reviews", async (req, res) => {
  try {
    res.json(await Review.find({ courseId: req.params.id }));
  } catch (e) { handleError(e, res); }
});

router.post("/courses/:id/reviews", async (req, res) => {
  try {
    const userEmail = String(req.body.userEmail || "").toLowerCase();

    // طالب واحد = تقييم واحد لكل كورس
    const exists = await Review.findOne({ courseId: req.params.id, userEmail });
    if (exists) {
      return res.status(409).json({ message: "You already reviewed this course" });
    }

    const review = await Review.create({
      ...pick(req.body, ["userEmail", "userName", "rating", "comment", "anonymous"]),
      courseId: req.params.id
    });
    res.status(201).json(review);
  } catch (e) { handleError(e, res); }
});

router.delete("/reviews/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Review not found" });
    const review = await Review.findByIdAndDelete(req.params.id);
    if (!review) return res.status(404).json({ message: "Review not found" });
    res.json({ message: "Review deleted" });
  } catch (e) { handleError(e, res); }
});

// ---------- السلة ----------
router.get("/cart/:email", async (req, res) => {
  try {
    const cart = await Cart.findOne({ userEmail: req.params.email.toLowerCase() });
    res.json(cart ? cart.courseIds : []);
  } catch (e) { handleError(e, res); }
});

router.put("/cart/:email", async (req, res) => {
  try {
    const courseIds = Array.isArray(req.body.courseIds) ? req.body.courseIds : [];
    const cart = await Cart.findOneAndUpdate(
      { userEmail: req.params.email.toLowerCase() },
      { courseIds },
      { new: true, upsert: true }
    );
    res.json(cart.courseIds);
  } catch (e) { handleError(e, res); }
});

export default router;