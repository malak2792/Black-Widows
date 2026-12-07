import express from "express";
import mongoose from "mongoose";
import Feedback from "../models/Feedback.js";
import Enrollment from "../models/Enrollment.js";
import Survey from "../models/Survey.js";
import Course from "../models/Course.js";
import { protect, allowRoles } from "../middleware/auth.js";

const router = express.Router();

router.post("/feedback", protect, allowRoles("student"), async (req, res, next) => {
  try {
    const { course, survey, rating, comment, anonymous, answers } = req.body;
    if (!mongoose.isValidObjectId(course) || !mongoose.isValidObjectId(survey)) {
      return res.status(400).json({ success: false, message: "Invalid course or survey ID", data: null });
    }
    const enrolled = await Enrollment.findOne({ student: req.user._id, course });
    if (!enrolled) {
      return res.status(403).json({
        success: false,
        message: "You are not enrolled in this course",
        data: null,
      });
    }
    const activeSurvey = await Survey.findOne({ _id: survey, course, active: true });
    if (!activeSurvey) {
      return res.status(404).json({ success: false, message: "Active survey not found", data: null });
    }
    const feedback = await Feedback.create({
      student: req.user._id,
      course,
      survey,
      rating,
      comment,
      anonymous: anonymous !== false,
      answers: Array.isArray(answers) ? answers : [],
    });
    res.status(201).json({
      success: true,
      message: "Feedback submitted",
      data: {
        feedback: {
          id: feedback._id,
          course: feedback.course,
          rating: feedback.rating,
          comment: feedback.comment,
          anonymous: feedback.anonymous,
          createdAt: feedback.createdAt,
        },
      },
    });
  } catch (error) {
    next(error);
  }
});

router.get("/feedback/me", protect, allowRoles("student"), async (req, res, next) => {
  try {
    const feedback = await Feedback.find({ student: req.user._id })
      .populate("course", "code title")
      .sort({ createdAt: -1 });
    res.json({ success: true, message: "Your feedback retrieved", data: { feedback } });
  } catch (error) {
    next(error);
  }
});

router.get(
  "/stats/courses",
  protect,
  allowRoles("instructor", "admin"),
  async (req, res, next) => {
    try {
      const rows = await Feedback.aggregate([
        {
          $group: {
            _id: "$course",
            averageRating: { $avg: "$rating" },
            count: { $sum: 1 },
            distribution: {
              $push: "$rating",
            },
          },
        },
      ]);
      const courseIds = rows.map((row) => row._id);
      const courses = await Course.find({ _id: { $in: courseIds } }).lean();
      const courseMap = new Map(courses.map((course) => [course._id.toString(), course]));
      const data = rows.map((row) => {
        const course = courseMap.get(row._id.toString());
        const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        row.distribution.forEach((rating) => {
          distribution[rating] = (distribution[rating] || 0) + 1;
        });
        return {
          course: course
            ? { id: course._id, code: course.code, title: course.title }
            : { id: row._id },
          averageRating: Number(row.averageRating.toFixed(2)),
          count: row.count,
          distribution,
        };
      });
      res.json({ success: true, message: "Course statistics retrieved", data: { stats: data } });
    } catch (error) {
      next(error);
    }
  }
);

router.get(
  "/courses/:id/stats",
  protect,
  allowRoles("instructor", "admin"),
  async (req, res, next) => {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(404).json({ success: false, message: "Course not found", data: null });
      }
      const rows = await Feedback.aggregate([
        { $match: { course: new mongoose.Types.ObjectId(req.params.id) } },
        {
          $group: {
            _id: "$course",
            averageRating: { $avg: "$rating" },
            count: { $sum: 1 },
            distribution: { $push: "$rating" },
          },
        },
      ]);
      if (rows.length === 0) {
        return res.json({
          success: true,
          message: "Course statistics retrieved",
          data: { averageRating: 0, count: 0, distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } },
        });
      }
      const row = rows[0];
      const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
      row.distribution.forEach((rating) => {
        distribution[rating] = (distribution[rating] || 0) + 1;
      });
      res.json({
        success: true,
        message: "Course statistics retrieved",
        data: {
          averageRating: Number(row.averageRating.toFixed(2)),
          count: row.count,
          distribution,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
