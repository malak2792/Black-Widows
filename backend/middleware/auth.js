import jwt from "jsonwebtoken";
import User from "../models/User.js";

export async function protect(req, res, next) {
  try {
    const authorization = req.headers.authorization || "";
    const token = authorization.startsWith("Bearer ")
      ? authorization.slice(7)
      : null;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
        data: null,
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User no longer exists",
        data: null,
      });
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}

export function allowRoles(...roles) {
  return (req, res, next) => {
    const role = String(req.user?.role || "").toLowerCase();
    if (!roles.map((item) => item.toLowerCase()).includes(role)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to perform this action",
        data: null,
      });
    }
    next();
  };
}
