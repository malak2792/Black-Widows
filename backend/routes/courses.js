import express from "express";
import mongoose from "mongoose";
import Course from "../models/Course.js";
import Review from "../models/Review.js";
import Feedback from "../models/Feedback.js";
import Cart from "../models/Cart.js";
import { protect, allowRoles } from "../middleware/auth.js";

const router = express.Router();
const fields = ["code", "title", "instructor", "department", "description", "image"];

const pick = (body) =>
  fields.reduce((result, field) => {
    if (body[field] !== undefined) result[field] = body[field];
    return result;
  }, {});

router.get("/courses", async (req, res, next) => {
  try {
    const courses = await Course.find().sort({ createdAt: -1 });
    res.json({ success: true, message: "Courses retrieved", data: { courses } });
  } catch (error) {
    next(error);
  }
});

router.get("/courses/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ success: false, message: "Course not found", data: null });
    }
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ success: false, message: "Course not found", data: null });
    }
    res.json({ success: true, message: "Course retrieved", data: { course } });
  } catch (error) {
    next(error);
  }
});

router.post(
  "/courses",
  protect,
  allowRoles("instructor", "admin"),
  async (req, res, next) => {
    try {
      const course = await Course.create({ ...pick(req.body), createdBy: req.user._id });
      res.status(201).json({ success: true, message: "Course created", data: { course } });
    } catch (error) {
      next(error);
    }
  }
);

router.put(
  "/courses/:id",
  protect,
  allowRoles("instructor", "admin"),
  async (req, res, next) => {
    try {
      const course = await Course.findByIdAndUpdate(req.params.id, pick(req.body), {
        new: true,
        runValidators: true,
      });
      if (!course) {
        return res.status(404).json({ success: false, message: "Course not found", data: null });
      }
      res.json({ success: true, message: "Course updated", data: { course } });
    } catch (error) {
      next(error);
    }
  }
);

router.delete(
  "/courses/:id",
  protect,
  allowRoles("instructor", "admin"),
  async (req, res, next) => {
    try {
      const course = await Course.findByIdAndDelete(req.params.id);
      if (!course) {
        return res.status(404).json({ success: false, message: "Course not found", data: null });
      }
      await Review.deleteMany({ courseId: req.params.id });
      await Feedback.deleteMany({ course: req.params.id });
      await Cart.updateMany({}, { $pull: { courseIds: req.params.id } });
      res.json({ success: true, message: "Course deleted", data: null });
    } catch (error) {
      next(error);
    }
  }
);

router.get("/reviews", protect, allowRoles("instructor", "admin"), async (req, res, next) => {
  try {
    const reviews = await Review.find()
      .populate("courseId", "code title")
      .sort({ createdAt: -1 });
    res.json({ success: true, message: "Reviews retrieved", data: { reviews } });
  } catch (error) {
    next(error);
  }
});

router.get("/reviews/summary", async (req, res, next) => {
  try {
    const reviews = await Review.find()
      .select("courseId rating")
      .lean();
    res.json({
      success: true,
      message: "Review summary retrieved",
      data: {
        reviews: reviews.map((review) => ({
          courseId: review.courseId,
          rating: review.rating,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
});

router.get("/courses/:id/reviews", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ success: false, message: "Course not found", data: null });
    }
    const reviews = await Review.find({ courseId: req.params.id }).sort({ createdAt: -1 });
    const publicReviews = reviews.map((review) => ({
      id: review._id,
      rating: review.rating,
      comment: review.comment,
      anonymous: review.anonymous,
      createdAt: review.createdAt,
    }));
    res.json({ success: true, message: "Reviews retrieved", data: { reviews: publicReviews } });
  } catch (error) {
    next(error);
  }
});

router.post("/courses/:id/reviews", protect, allowRoles("student"), async (req, res, next) => {
  try {
    const exists = await Review.findOne({ courseId: req.params.id, student: req.user._id });
    if (exists) {
      return res.status(409).json({
        success: false,
        message: "You already reviewed this course",
        data: null,
      });
    }
    const review = await Review.create({
      courseId: req.params.id,
      student: req.user._id,
      rating: req.body.rating,
      comment: req.body.comment,
      anonymous: req.body.anonymous !== false,
    });
    res.status(201).json({ success: true, message: "Review submitted", data: { review } });
  } catch (error) {
    next(error);
  }
});

router.delete("/reviews/:id", protect, async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ success: false, message: "Review not found", data: null });
    }
    const isOwner = review.student.toString() === req.user._id.toString();
    if (!isOwner && !["instructor", "admin"].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You cannot delete this review",
        data: null,
      });
    }
    await review.deleteOne();
    res.json({ success: true, message: "Review deleted", data: null });
  } catch (error) {
    next(error);
  }
});
// الطالب يجيب تقييمه هو على كورس معين
router.get("/my-review/:courseId", protect, allowRoles("student"), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.courseId)) {
      return res.status(400).json({ success: false, message: "Invalid course ID", data: null });
    }
    const review = await Review.findOne({ student: req.user._id, courseId: req.params.courseId });
    res.json({
      success: true,
      message: "Your review retrieved",
      data: {
        review: review
          ? {
              id: review._id,
              rating: review.rating,
              comment: review.comment,
              anonymous: review.anonymous,
              createdAt: review.createdAt,
            }
          : null,
      },
    });
  } catch (error) {
    next(error);
  }
});

// الطالب يمسح تقييمه عشان يكتب واحد جديد
router.delete("/my-review/:courseId", protect, allowRoles("student"), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.courseId)) {
      return res.status(400).json({ success: false, message: "Invalid course ID", data: null });
    }
    const deleted = await Review.findOneAndDelete({
      student: req.user._id,
      courseId: req.params.courseId,
    });
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Review not found", data: null });
    }
    res.json({ success: true, message: "Review deleted", data: null });
  } catch (error) {
    next(error);
  }
});
export default router;
