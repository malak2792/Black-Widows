import User from "../models/User.js";

// ايميل المستخدم الحالي من الهيدر (الفرونت بيبعته مع كل طلب)
export const viewerEmail = (req) =>
  String(req.header("x-user-email") || "").trim().toLowerCase();

// لازم يكون مسجل دخول: بنجيب اليوزر من الداتابيز ونحطه في req.user
export const requireLogin = async (req, res, next) => {
  try {
    const email = viewerEmail(req);
    if (!email) return res.status(401).json({ message: "Please login first" });

    // collation عشان المقارنه تتجاهل حاله الحروف
    const user = await User.findOne({ email }).collation({ locale: "en", strength: 2 });
    if (!user) return res.status(401).json({ message: "Please login first" });

    req.user = user;
    next();
  } catch (e) {
    res.status(500).json({ message: "Server error" });
  }
};

// الدكتور بس (بعد requireLogin)
export const requireInstructor = (req, res, next) => {
  if (!req.user || req.user.role !== "Instructor") {
    return res.status(403).json({ message: "Only instructors can manage courses" });
  }
  next();
};

// صاحب الحساب بس: ايميل الهيدر لازم يطابق :email في اللينك (بعد requireLogin)
export const requireSelf = (req, res, next) => {
  const target = String(req.params.email || "").trim().toLowerCase();
  if (!req.user || target !== req.user.email.toLowerCase()) {
    return res.status(403).json({ message: "You can only access your own data" });
  }
  next();
};