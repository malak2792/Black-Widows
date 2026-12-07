export const normalizeRole = (role) => {
  const value = String(role || "student").toLowerCase();
  return value === "student" || value === "instructor" || value === "admin"
    ? value
    : "student";
};

export const isInstructor = (user) =>
  ["instructor", "admin"].includes(normalizeRole(user?.role));

export const isStudent = (user) => normalizeRole(user?.role) === "student";
