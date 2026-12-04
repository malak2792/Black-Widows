import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["Student", "Instructor"], default: "Student" },
  department: { type: String, default: "" },
  universityId: { type: String, default: "" },
  // لينك صورة البروفايل (من Cloudinary)
  image: { type: String, default: "" }
});

export default mongoose.model("User", userSchema);