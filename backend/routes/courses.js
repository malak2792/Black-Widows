import express from "express";
import mongoose from "mongoose";
import Course from "../models/Course.js";
import Review from "../models/Review.js";
import Cart from "../models/Cart.js";
import { requireLogin, requireInstructor, requireSelf, viewerEmail } from "../middleware/auth.js";

const router = express.Router();

// createdBy مش في القايمه: بيتحدد من السيرفر (الدكتور اللي عمل الكورس) ومينفعش يتغير
const COURSE_FIELDS = ["code", "title", "instructor", "department", "description", "image"];
const pick = (body, fields) =>
  fields.reduce((obj, f) => (body[f] !== undefined ? { ...obj, [f]: body[f] } : obj), {});

const handleError = (error, res) => {
  if (error.code === 11000) return res.status(409).json({ message: "Course code already exists" });
  if (error.name === "ValidationError") return res.status(400).json({ message: "Invalid data" });
  res.status(500).json({ message: "Server error" });
};

// صاحب الكورس: createdBy = ايميل الدكتور (والكورسات القديمه اللي من غير createdBy بنقارن باسم الدكتور)
const isCourseOwner = (course, user) => {
  const owner = String(course.createdBy || "").trim().toLowerCase();
  if (owner) return owner === user.email.toLowerCase();
  return !!course.instructor && course.instructor === user.name;
};

// حمايه التقييم المجهول: بنمسح الايميل ونبدل الاسم، الا لو اللي بيطلب هو صاحب التقييم
const sanitizeReview = (review, viewer) => {
  const data = review.toJSON();
  const isOwner = viewer && String(data.userEmail || "").toLowerCase() === viewer;
  if (data.anonymous && !isOwner) {
    data.userEmail = "";
    data.userName = "Anonymous student";
  }
  return data;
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

router.post("/courses", requireLogin, requireInstructor, async (req, res) => {
  try {
    const course = await Course.create({
      ...pick(req.body, COURSE_FIELDS),
      createdBy: req.user.email,
    });
    res.status(201).json(course);
  } catch (e) { handleError(e, res); }
});

router.put("/courses/:id", requireLogin, requireInstructor, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Course not found" });
    const existing = await Course.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: "Course not found" });
    if (!isCourseOwner(existing, req.user)) {
      return res.status(403).json({ message: "You can only edit your own courses" });
    }

    const course = await Course.findByIdAndUpdate(
      req.params.id,
      pick(req.body, COURSE_FIELDS),
      { new: true, runValidators: true }
    );
    res.json(course);
  } catch (e) { handleError(e, res); }
});

router.delete("/courses/:id", requireLogin, requireInstructor, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Course not found" });
    const existing = await Course.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: "Course not found" });
    if (!isCourseOwner(existing, req.user)) {
      return res.status(403).json({ message: "You can only delete your own courses" });
    }

    await Course.findByIdAndDelete(req.params.id);
    // امسح تقييمات الكورس وشيله من كل السلات
    await Review.deleteMany({ courseId: req.params.id });
    await Cart.updateMany({}, { $pull: { courseIds: req.params.id } });
    res.json({ message: "Course deleted" });
  } catch (e) { handleError(e, res); }
});

// ---------- التقييمات ----------
router.get("/reviews", async (req, res) => {
  try {
    const viewer = viewerEmail(req);
    const reviews = await Review.find();
    res.json(reviews.map((r) => sanitizeReview(r, viewer)));
  } catch (e) { handleError(e, res); }
});

router.get("/courses/:id/reviews", async (req, res) => {
  try {
    const viewer = viewerEmail(req);
    const reviews = await Review.find({ courseId: req.params.id });
    res.json(reviews.map((r) => sanitizeReview(r, viewer)));
  } catch (e) { handleError(e, res); }
});

router.post("/courses/:id/reviews", requireLogin, async (req, res) => {
  try {
    // الايميل بييجي من الهيدر (مش من الـ body) عشان محدش يقيّم باسم حد تاني
    const userEmail = req.user.email.toLowerCase();
    if (req.body.userEmail && String(req.body.userEmail).toLowerCase() !== userEmail) {
      return res.status(403).json({ message: "You can only review as yourself" });
    }

    // طالب واحد = تقييم واحد لكل كورس
    const exists = await Review.findOne({ courseId: req.params.id, userEmail });
    if (exists) {
      return res.status(409).json({ message: "You already reviewed this course" });
    }

    const review = await Review.create({
      ...pick(req.body, ["userName", "rating", "comment", "anonymous"]),
      userEmail,
      courseId: req.params.id
    });

    // بعد التقييم الكورس يتشال من سلة الطالب (السله = كورسات لسه محتاجه تقييم)
    await Cart.updateOne({ userEmail }, { $pull: { courseIds: req.params.id } });

    res.status(201).json(review);
  } catch (e) { handleError(e, res); }
});

// تعديل التقييم: صاحبه بس
router.put("/reviews/:id", requireLogin, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Review not found" });
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: "Review not found" });
    if (String(review.userEmail).toLowerCase() !== req.user.email.toLowerCase()) {
      return res.status(403).json({ message: "You can only edit your own review" });
    }

    review.set(pick(req.body, ["rating", "comment", "anonymous"]));
    await review.save();
    res.json(review);
  } catch (e) { handleError(e, res); }
});

// حذف التقييم: صاحبه بس
router.delete("/reviews/:id", requireLogin, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Review not found" });
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: "Review not found" });
    if (String(review.userEmail).toLowerCase() !== req.user.email.toLowerCase()) {
      return res.status(403).json({ message: "You can only delete your own review" });
    }

    await Review.findByIdAndDelete(req.params.id);
    res.json({ message: "Review deleted" });
  } catch (e) { handleError(e, res); }
});

// ---------- السلة (صاحبها بس) ----------
router.get("/cart/:email", requireLogin, requireSelf, async (req, res) => {
  try {
    const cart = await Cart.findOne({ userEmail: req.params.email.toLowerCase() });
    res.json(cart ? cart.courseIds : []);
  } catch (e) { handleError(e, res); }
});

router.put("/cart/:email", requireLogin, requireSelf, async (req, res) => {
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
