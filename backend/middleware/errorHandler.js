export function notFound(req, res, next) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
    data: null,
  });
}
export function errorHandler(error, req, res, next) {
  if (error.code === 11000) {
    console.log("DUPLICATE:", error.keyPattern, error.keyValue);
    return res.status(409).json({
      success: false,
      message: "A record with this value already exists",
      data: null,
    });
  }
  if (error.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: "Invalid data",
      data: null,
    });
  }

  if (error.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid ID",
      data: null,
    });
  }

  if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
      data: null,
    });
  }

  const statusCode = error.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: statusCode === 500 ? "Server error" : error.message,
    data: null,
  });
}
