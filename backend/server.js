import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

import authRoutes from "./routes/auth.js";
import courseRoutes from "./routes/courses.js";
import uploadRoutes, { UPLOADS_DIR } from "./routes/upload.js";
import seedAll from "./seed.js";

dotenv.config();

const app = express();

// ورا proxy الاستضافه (Render وغيره) عشان لينكات الصور تبقى https
app.set("trust proxy", 1);

// رابط/روابط الفرونت المرفوع (CLIENT_URL) مفصوله بفاصله لو اكتر من واحد
const allowedOrigins = String(process.env.CLIENT_URL || "")
  .split(",")
  .map((u) => u.trim().replace(/\/$/, ""))
  .filter(Boolean);

// اسمح لاي بورت على localhost (3000 او 3001 ...) وقت التطوير
app.use(
  cors({
    origin: (origin, callback) => {
      if (
        !origin ||
        /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin) ||
        allowedOrigins.includes(origin)
      ) {
        return callback(null, true);
      }
      callback(new Error("Not allowed by CORS"));
    },
  })
);app.use(express.json({ limit: "5mb" }));

app.use("/uploads", express.static(UPLOADS_DIR));
app.use("/api", authRoutes);
app.use("/api", uploadRoutes);
app.use("/api", courseRoutes);

app.get("/", (req, res) => {
  res.send("Backend server for Course Feedback System is running!");
});

async function startServer() {
  try {
    if (!process.env.MONGO_URI) {
      console.error("MONGO_URI is missing in .env file");
      process.exit(1);
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected successfully!");

    await seedAll();
    console.log("Database checked & seeded successfully!");

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  } catch (error) {
    console.error("Database connection / start failed:", error.message);
    process.exit(1);
  }
}

startServer();