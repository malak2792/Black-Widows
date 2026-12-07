import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { fileURLToPath } from "url";

const router = express.Router();

// الصور بتتحفظ في backend/uploads
const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const UPLOADS_DIR = path.join(__dirname, "..", "uploads");
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const ALLOWED = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

const storage = multer.diskStorage({
  destination: UPLOADS_DIR,
  filename: (req, file, cb) =>
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ALLOWED[file.mimetype]}`),
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) =>
    ALLOWED[file.mimetype] ? cb(null, true) : cb(new Error("Only image files are allowed")),
});

// POST /api/upload  (form-data: image) -> { url }
router.post("/upload", (req, res) => {
  upload.single("image")(req, res, (err) => {
    if (err) {
      const message =
        err.code === "LIMIT_FILE_SIZE" ? "Image is too large. Maximum size is 5 MB." : err.message;
      return res.status(400).json({ success: false, message, data: null });
    }
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No image uploaded",
        data: null,
      });
    }

    // اللينك اللي هيتخزن في الداتابيز
    const url = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;
    res.status(201).json({
      success: true,
      message: "Image uploaded",
      data: { url },
    });
  });
});

export default router;
