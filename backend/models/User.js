import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, minlength: 2, maxlength: 100, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email address"],
    },
    password: { type: String, required: true, minlength: 6, select: false },
    role: {
      type: String,
      enum: ["student", "instructor", "admin"],
      default: "student",
      lowercase: true,
    },
    department: { type: String, maxlength: 100, default: "", trim: true },
    universityId: { type: String, maxlength: 50, default: "", trim: true },
    image: { type: String, default: "", trim: true },
  },
  { timestamps: true }
);

userSchema.set("toJSON", {
  transform: (doc, ret) => {
    delete ret.password;
    delete ret.__v;
  },
});

export default mongoose.model("User", userSchema);