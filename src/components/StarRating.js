import React from "react";
// عرض النجوم والمتوسط (للعرض فقط)
function StarRating({ value = 0, count }) {
  const rounded = Math.round(value);

  return (
    <span className="stars">
      <span className="stars-icons">
        {"★".repeat(rounded)}
        {"☆".repeat(5 - rounded)}
      </span>
      <span className="stars-text">
        {count === 0
          ? "No ratings yet"
          : `${value.toFixed(1)}${count !== undefined ? ` (${count})` : ""}`}
      </span>
    </span>
  );
}

export default StarRating;