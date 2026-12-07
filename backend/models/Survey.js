import mongoose from "mongoose";

const questionSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true, maxlength: 300 },
    required: { type: Boolean, default: true },
  },
  { _id: true }
);

const surveySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 150 },
    course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true, index: true },
    questions: { type: [questionSchema], default: [] },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

surveySchema.index({ course: 1, active: 1 });

export default mongoose.model("Survey", surveySchema);
