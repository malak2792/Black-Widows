import mongoose from "mongoose";

const cartSchema = new mongoose.Schema({
  userEmail: { type: String, required: true, unique: true, lowercase: true },
  courseIds: { type: [String], default: [] }
});

export default mongoose.model("Cart", cartSchema);