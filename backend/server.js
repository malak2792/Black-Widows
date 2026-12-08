import Cart from "./models/Cart.js";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import authRoutes from "./routes/auth.js";
import courseRoutes from "./routes/courses.js";
import uploadRoutes, { UPLOADS_DIR } from "./routes/upload.js";
import enrollmentRoutes from "./routes/enrollments.js";
import surveyRoutes from "./routes/surveys.js";
import feedbackRoutes from "./routes/feedback.js";
import cartRoutes from "./routes/cart.js";
import profileRoutes from "./routes/profile.js";
import seedAll from "./seed.js";
import { connectDatabase } from "./config/db.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";

dotenv.config();

const app = express();

// اسمح لاي بورت على localhost (3000 او 3001 ...) وقت التطوير
app.use(
  cors({
    origin: (origin, callback) => {
      const allowed = String(process.env.CLIENT_ORIGINS || "")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
      if (
        !origin ||
        allowed.includes(origin) ||
        /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)
      ) {
        return callback(null, true);
      }
      callback(new Error("Not allowed by CORS"));
    },
  })
);app.use(express.json({ limit: "5mb" }));

app.use("/uploads", express.static(UPLOADS_DIR));
app.use("/api", authRoutes);
app.use("/api", profileRoutes);
app.use("/api", uploadRoutes);
app.use("/api", courseRoutes);
app.use("/api", enrollmentRoutes);
app.use("/api", surveyRoutes);
app.use("/api", feedbackRoutes);
app.use("/api", cartRoutes);

app.get("/", (req, res) => {
  res.send("Backend server for Course Feedback System is running!");
});

async function startServer() {
  try {
    await connectDatabase();

    await seedAll();
    console.log("Database checked & seeded successfully!");

    app.use(notFound);
    app.use(errorHandler);

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  } catch (error) {
    console.error("Database connection / start failed:", error.message);
    process.exit(1);
  }
}

startServer();