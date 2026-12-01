import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema({
  courseId: { type: String, required: true },
  userEmail: { type: String, required: true, lowercase: true },
  userName: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, default: "" },
  anonymous: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

reviewSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform: (doc, ret) => { delete ret._id; return ret; }
});

export default mongoose.model("Review", reviewSchema);