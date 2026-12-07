import mongoose from "mongoose";

const cartSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    courseIds: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: "Course" }], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model("Cart", cartSchema);