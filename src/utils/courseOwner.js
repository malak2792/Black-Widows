// هل المستخدم هو صاحب الكورس؟ (نفس منطق السيرفر)
// createdBy = ايميل الدكتور اللي عمل الكورس، والكورسات القديمه بنقارن باسم الدكتور
export const isCourseOwner = (course, user) => {
  if (!course || !user || user.role !== "Instructor") return false;
  const owner = String(course.createdBy || "").trim().toLowerCase();
  if (owner) return owner === String(user.email || "").toLowerCase();
  return !!course.instructor && course.instructor === user.name;
};