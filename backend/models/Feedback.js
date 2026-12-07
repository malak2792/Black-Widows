import mongoose from "mongoose";

const answerSchema = new mongoose.Schema(
  {
    question: { type: mongoose.Schema.Types.ObjectId, required: true },
    value: { type: mongoose.Schema.Types.Mixed, required: true },
  },
  { _id: false }
);

const feedbackSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true, index: true },
    survey: { type: mongoose.Schema.Types.ObjectId, ref: "Survey", required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, default: "", maxlength: 1000, trim: true },
    anonymous: { type: Boolean, default: true },
    answers: { type: [answerSchema], default: [] },
  },
  { timestamps: true }
);

feedbackSchema.index({ student: 1, course: 1 }, { unique: true });
feedbackSchema.index({ course: 1, rating: 1 });

export default mongoose.model("Feedback", feedbackSchema);
