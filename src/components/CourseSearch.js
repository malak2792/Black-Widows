import React from "react";

// شريط البحث والفلترة (بيستقبل القيم من CourseList)
function CourseSearch({
  search,
  department,
  minRating,
  departments,
  onChange,
  onReset,
}) {
  return (
    <div className="search-bar">
      {/* بحث بالاسم او الكود او اسم الدكتور */}
      <div className="form-group">
        <label htmlFor="course-search">Search</label>
        <input
          id="course-search"
          type="text"
          placeholder="Course name, code or instructor"
          value={search}
          onChange={(e) => onChange("search", e.target.value)}
        />
      </div>

      {/* فلتر القسم */}
      <div className="form-group">
        <label htmlFor="course-dept">Department</label>
        <select
          id="course-dept"
          className="form-select"
          value={department}
          onChange={(e) => onChange("department", e.target.value)}
        >
          <option value="All">All departments</option>
          {departments.map((dept) => (
            <option key={dept} value={dept}>
              {dept}
            </option>
          ))}
        </select>
      </div>

      {/* فلتر اقل تقييم */}
      <div className="form-group">
        <label htmlFor="course-rating">Minimum rating</label>
        <select
          id="course-rating"
          className="form-select"
          value={minRating}
          onChange={(e) => onChange("minRating", e.target.value)}
        >
          <option value="0">Any rating</option>
          <option value="4">4★ and above</option>
          <option value="3">3★ and above</option>
          <option value="2">2★ and above</option>
        </select>
      </div>

      <button type="button" className="btn-secondary" onClick={onReset}>
        Reset
      </button>
    </div>
  );
}

export default CourseSearch;