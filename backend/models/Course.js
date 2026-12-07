import mongoose from "mongoose";

// موديل الكورس: نفس الحقول اللي routes/courses.js بيقبلها (COURSE_FIELDS)
const courseSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    instructor: { type: String, required: true, trim: true },
    department: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    image: { type: String, default: "" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  {
    timestamps: true,
    // الفرونت بيستخدم course.id بدل _id
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (doc, ret) => {
        delete ret._id;
        return ret;
      },
    },
  }
);

export default mongoose.model("Course", courseSchema);