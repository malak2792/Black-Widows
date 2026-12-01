import mongoose from "mongoose";

const courseSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, trim: true },
  title: { type: String, required: true, trim: true },
  instructor: { type: String, required: true, trim: true },
  department: { type: String, required: true, trim: true },
  description: { type: String, default: "" },
  image: { type: String, default: "" },
  createdBy: { type: String, default: "" }
});

// الفرونت متعود على الحقل id مش _id
courseSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform: (doc, ret) => { delete ret._id; return ret; }
});

export default mongoose.model("Course", courseSchema);