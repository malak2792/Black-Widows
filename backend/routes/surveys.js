import express from "express";
import mongoose from "mongoose";
import Survey from "../models/Survey.js";
import { protect, allowRoles } from "../middleware/auth.js";

const router = express.Router();

router.get("/surveys", protect, async (req, res, next) => {
  try {
    const query = req.user.role === "student" ? { active: true } : {};
    if (req.query.course) query.course = req.query.course;
    const surveys = await Survey.find(query).populate("course", "code title").sort({ createdAt: -1 });
    res.json({ success: true, message: "Surveys retrieved", data: { surveys } });
  } catch (error) {
    next(error);
  }
});

router.post(
  "/surveys",
  protect,
  allowRoles("instructor", "admin"),
  async (req, res, next) => {
    try {
      const { title, course, questions, active } = req.body;
      const survey = await Survey.create({ title, course, questions, active });
      res.status(201).json({ success: true, message: "Survey created", data: { survey } });
    } catch (error) {
      next(error);
    }
  }
);

router.put(
  "/surveys/:id",
  protect,
  allowRoles("instructor", "admin"),
  async (req, res, next) => {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(404).json({ success: false, message: "Survey not found", data: null });
      }
      const survey = await Survey.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true, runValidators: true }
      );
      if (!survey) {
        return res.status(404).json({ success: false, message: "Survey not found", data: null });
      }
      res.json({ success: true, message: "Survey updated", data: { survey } });
    } catch (error) {
      next(error);
    }
  }
);

router.delete(
  "/surveys/:id",
  protect,
  allowRoles("instructor", "admin"),
  async (req, res, next) => {
    try {
      const survey = await Survey.findByIdAndDelete(req.params.id);
      if (!survey) {
        return res.status(404).json({ success: false, message: "Survey not found", data: null });
      }
      res.json({ success: true, message: "Survey deleted", data: null });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
