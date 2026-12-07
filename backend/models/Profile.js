import mongoose from "mongoose";

const profileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    fullName: { type: String, required: true, minlength: 2, maxlength: 100, trim: true },
    phone: { type: String, maxlength: 30, trim: true },
    department: { type: String, maxlength: 100, trim: true },
    avatar: { type: String, trim: true },
  },
  { timestamps: true }
);

profileSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
  },
});

export default mongoose.model("Profile", profileSchema);
