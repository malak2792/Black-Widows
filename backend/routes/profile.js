import express from "express";
import Profile from "../models/Profile.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/profile/me", protect, async (req, res, next) => {
  try {
    const profile = await Profile.findOne({ user: req.user._id }).populate(
      "user",
      "email role"
    );
    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Profile not found",
        data: null,
      });
    }
    res.json({
      success: true,
      message: "Profile retrieved",
      data: { profile },
    });
  } catch (error) {
    next(error);
  }
});

router.put("/profile/me", protect, async (req, res, next) => {
  try {
    const protectedFields = ["email", "password", "role"];
    if (protectedFields.some((field) => req.body[field] !== undefined)) {
      return res.status(400).json({
        success: false,
        message: "Email, password and role cannot be changed here",
        data: null,
      });
    }
    const allowedFields = ["fullName", "phone", "department", "avatar"];
    const changes = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) changes[field] = req.body[field];
    });
    const profile = await Profile.findOneAndUpdate(
      { user: req.user._id },
      changes,
      { new: true, runValidators: true }
    ).populate("user", "email role");
    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Profile not found",
        data: null,
      });
    }
    res.json({
      success: true,
      message: "Profile updated",
      data: { profile },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
