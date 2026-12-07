import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { protect, allowRoles } from "../middleware/auth.js";

const router = express.Router();

const toSafe = (user) => {
  const { password, __v, ...rest } = user.toObject();
  rest.role = String(rest.role || "student").toLowerCase();
  rest.id = rest._id ? rest._id.toString() : rest.id;
  delete rest._id;
  return rest;
};

const createToken = (user) =>
  jwt.sign({ id: user._id.toString(), role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

router.post("/auth/register", async (req, res, next) => {
  try {
    const { name, email, password, role, department, universityId } = req.body;
    if (!String(name || "").trim() || !String(email || "").trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required",
        data: null,
      });
    }
    if (String(password).length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
        data: null,
      });
    }
    const hashed = await bcrypt.hash(password, 10);
    const requestedRole = String(role || "student").toLowerCase();
    const allowedRole = ["student", "instructor"].includes(requestedRole)
      ? requestedRole
      : "student";
    const user = await User.create({
      name: String(name).trim(),
      email,
      password: hashed,
      role: allowedRole,
      department,
      universityId
    });
    res.status(201).json({
      success: true,
      message: "Account created successfully",
      data: { user: toSafe(user), token: createToken(user) },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email already exists",
        data: null,
      });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: "Invalid data",
        data: null,
      });
    }
    next(error);
  }
});

router.post("/auth/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: String(email || "").toLowerCase() }).select("+password");
    const ok = user && (await bcrypt.compare(password || "", user.password));
    if (!ok) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
        data: null,
      });
    }
    res.json({
      success: true,
      message: "Login successful",
      data: { user: toSafe(user), token: createToken(user) },
    });
  } catch (error) {
    next(error);
  }
});

router.get("/auth/me", protect, async (req, res) => {
  res.json({
    success: true,
    message: "Profile retrieved",
    data: { user: toSafe(req.user) },
  });
});

router.put("/users/me", protect, async (req, res, next) => {
  try {
    const allowed = ["name", "department", "universityId", "image"];
    const changes = {};
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) changes[field] = req.body[field];
    });

    router.get("/users", protect, allowRoles("admin"), async (req, res, next) => {
      try {
        const users = await User.find().sort({ createdAt: -1 });
        res.json({
          success: true,
          message: "Users retrieved",
          data: { users: users.map((user) => toSafe(user)) },
        });
      } catch (error) {
        next(error);
      }
    });

    router.put("/users/:id", protect, allowRoles("admin"), async (req, res, next) => {
      try {
        const allowed = ["name", "email", "role", "department", "universityId", "image"];
        const changes = {};
        allowed.forEach((field) => {
          if (req.body[field] !== undefined) changes[field] = req.body[field];
        });
        if (changes.role) {
          changes.role = String(changes.role).toLowerCase();
          if (!["student", "instructor", "admin"].includes(changes.role)) {
            return res.status(400).json({
              success: false,
              message: "Invalid role",
              data: null,
            });
          }
        }
        const user = await User.findByIdAndUpdate(req.params.id, changes, {
          new: true,
          runValidators: true,
        });
        if (!user) {
          return res.status(404).json({ success: false, message: "User not found", data: null });
        }
        res.json({
          success: true,
          message: "User updated",
          data: { user: toSafe(user) },
        });
      } catch (error) {
        next(error);
      }
    });

    // الصورة لازم تكون لينك او فاضيه (يعني حذف الصورة)
    if (changes.image !== undefined) {
      const img = String(changes.image).trim();
      if (img && !/^https?:\/\//i.test(img)) {
        return res.status(400).json({
          success: false,
          message: "Image must be a valid link",
          data: null,
        });
      }
      changes.image = img;
    }
    const user = await User.findByIdAndUpdate(req.user._id, changes, {
      new: true,
      runValidators: true,
    });
    res.json({
      success: true,
      message: "Profile updated",
      data: { user: toSafe(user) },
    });
  } catch (error) {
    next(error);
  }
});

export default router;