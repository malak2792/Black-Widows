import express from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { requireLogin, requireSelf } from "../middleware/auth.js";

const router = express.Router();

const toSafe = (user) => {
  const { password, __v, ...rest } = user.toObject();
  return rest;
};

router.post("/auth/register", async (req, res) => {
  try {
    const { name, email, password, role, department, universityId } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email and password are required" });
    }
    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashed,
      role: role === "Instructor" ? "Instructor" : "Student",
      department,
      universityId
    });
    res.status(201).json(toSafe(user));
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "Email already exists" });
    if (error.name === "ValidationError") return res.status(400).json({ message: "Invalid data" });
    res.status(500).json({ message: "Server error" });
  }
});

router.post("/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: String(email || "").toLowerCase() });
    const ok = user && (await bcrypt.compare(password || "", user.password));
    if (!ok) return res.status(401).json({ message: "Invalid email or password" });
    res.json(toSafe(user));
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

router.put("/users/:email", requireLogin, requireSelf, async (req, res) => {
  try {
    const allowed = ["name", "department", "universityId", "image"];
    const changes = {};
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) changes[field] = req.body[field];
    });

    // الصورة لازم تكون لينك او فاضيه (يعني حذف الصورة)
    if (changes.image !== undefined) {
      const img = String(changes.image).trim();
      if (img && !/^https?:\/\//i.test(img)) {
        return res.status(400).json({ message: "Image must be a valid link" });
      }
      changes.image = img;
    }
    const user = await User.findOneAndUpdate(
      { email: req.params.email.toLowerCase() },
      changes,
      { new: true, runValidators: true }
    );
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(toSafe(user));
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

export default router;