import express from "express";
import mongoose from "mongoose";
import Cart from "../models/Cart.js";
import Feedback from "../models/Feedback.js";
import Enrollment from "../models/Enrollment.js";
import Survey from "../models/Survey.js";
import { protect, allowRoles } from "../middleware/auth.js";

const router = express.Router();

router.get("/cart", protect, allowRoles("student"), async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ student: req.user._id }).populate(
      "courseIds",
      "code title instructor department image"
    );
    res.json({
      success: true,
      message: "Cart retrieved",
      data: { courseIds: cart ? cart.courseIds : [] },
    });
  } catch (error) {
    next(error);
  }
});

router.put("/cart", protect, allowRoles("student"), async (req, res, next) => {
  try {
    const courseIds = Array.isArray(req.body.courseIds) ? req.body.courseIds : [];
    if (courseIds.some((id) => !mongoose.isValidObjectId(id))) {
      return res.status(400).json({ success: false, message: "Invalid course ID", data: null });
    }
    const cart = await Cart.findOneAndUpdate(
      { student: req.user._id },
      { courseIds },
      { new: true, upsert: true, runValidators: true }
    );
    res.json({ success: true, message: "Cart updated", data: { courseIds: cart.courseIds } });
  } catch (error) {
    next(error);
  }
});

router.post("/cart/submit", protect, allowRoles("student"), async (req, res, next) => {
  try {
    const items = Array.isArray(req.body.items) ? req.body.items : [];
    if (items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one course feedback is required",
        data: null,
      });
    }

    const submitted = [];
    for (const item of items) {
      if (!mongoose.isValidObjectId(item.course) || !mongoose.isValidObjectId(item.survey)) {
        return res.status(400).json({ success: false, message: "Invalid course or survey ID", data: null });
      }
      const enrolled = await Enrollment.findOne({
        student: req.user._id,
        course: item.course,
      });
      if (!enrolled) {
        return res.status(403).json({
          success: false,
          message: "You are not enrolled in this course",
          data: null,
        });
      }
      const survey = await Survey.findOne({
        _id: item.survey,
        course: item.course,
        active: true,
      });
      if (!survey) {
        return res.status(404).json({ success: false, message: "Active survey not found", data: null });
      }
      const existing = await Feedback.findOne({ student: req.user._id, course: item.course });
      if (existing) {
        return res.status(409).json({
          success: false,
          message: "You already submitted feedback for this course",
          data: null,
        });
      }
      submitted.push({
        student: req.user._id,
        course: item.course,
        survey: item.survey,
        rating: item.rating,
        comment: item.comment || "",
        anonymous: item.anonymous !== false,
        answers: Array.isArray(item.answers) ? item.answers : [],
      });
    }

    const feedback = await Feedback.insertMany(submitted);
    await Cart.findOneAndUpdate(
      { student: req.user._id },
      { $pullAll: { courseIds: submitted.map((item) => item.course) } }
    );
    res.status(201).json({
      success: true,
      message: "Feedback submitted",
      data: { feedback },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
