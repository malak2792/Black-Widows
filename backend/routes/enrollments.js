import express from "express";
import Enrollment from "../models/Enrollment.js";
import { protect, allowRoles } from "../middleware/auth.js";

const router = express.Router();

router.get("/enrollments/me", protect, allowRoles("student"), async (req, res, next) => {
  try {
    const enrollments = await Enrollment.find({ student: req.user._id })
      .populate("course", "code title department image")
      .sort({ createdAt: -1 });
    res.json({ success: true, message: "Enrollments retrieved", data: { enrollments } });
  } catch (error) {
    next(error);
  }
});

router.post(
  "/enrollments",
  protect,
  allowRoles("instructor", "admin"),
  async (req, res, next) => {
    try {
      const { student, course } = req.body;
      const enrollment = await Enrollment.create({ student, course });
      res.status(201).json({
        success: true,
        message: "Enrollment created",
        data: { enrollment },
      });
    } catch (error) {
      next(error);
    }
  }
);

router.delete(
  "/enrollments/:id",
  protect,
  allowRoles("instructor", "admin"),
  async (req, res, next) => {
    try {
      const enrollment = await Enrollment.findByIdAndDelete(req.params.id);
      if (!enrollment) {
        return res.status(404).json({ success: false, message: "Enrollment not found", data: null });
      }
      res.json({ success: true, message: "Enrollment deleted", data: null });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
