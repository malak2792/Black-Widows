import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Profile from "../models/Profile.js";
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
  let user;
  try {
    const { fullName, email, password, role, department, phone } = req.body;
    if (!String(fullName || "").trim() || !String(email || "").trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Full name, email and password are required",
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

    const requestedRole = String(role || "student").toLowerCase();
    const allowedRole = ["student", "instructor"].includes(requestedRole)
      ? requestedRole
      : "student";
    const hashedPassword = await bcrypt.hash(password, 10);
    user = await User.create({
      email,
      password: hashedPassword,
      role: allowedRole,
    });

    try {
      await Profile.create({
        user: user._id,
        fullName: String(fullName).trim(),
        department,
        phone,
      });
    } catch (profileError) {
      await User.deleteOne({ _id: user._id });
      throw profileError;
    }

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
    const user = await User.findOne({
      email: String(email || "").toLowerCase(),
    }).select("+password");
    const isValid = user && (await bcrypt.compare(password || "", user.password));
    if (!isValid) {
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
    message: "Account retrieved",
    data: { user: toSafe(req.user) },
  });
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
    const changes = {};
    ["email", "role"].forEach((field) => {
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
      return res.status(404).json({
        success: false,
        message: "User not found",
        data: null,
      });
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

export default router;
