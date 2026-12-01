import React, { useState } from "react";

const MAX_SIZE_MB = 2;
const MAX_WIDTH = 800;

// رفع صوره + معاينه (preview) + حذفها
function ImageUpload({ value, onChange }) {
  const [error, setError] = useState("");

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // لازم ملف صوره
    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file (JPG, PNG, ...).");
      e.target.value = "";
      return;
    }

    // حجم الصوره
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      setError(`Image is too large. Maximum size is ${MAX_SIZE_MB} MB.`);
      e.target.value = "";
      return;
    }

    setError("");

    // اقرا الصوره وصغرها عشان متملاش التخزين
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, MAX_WIDTH / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        onChange(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.onerror = () => setError("Could not read this image.");
      img.src = reader.result;
    };
    reader.onerror = () => setError("Could not read this file.");
    reader.readAsDataURL(file);

    // عشان اقدر اختار نفس الملف تاني
    e.target.value = "";
  };

  return (
    <div className="form-group">
      <span className="field-label">Course Thumbnail</span>

      {error && <div className="alert-box error-box">{error}</div>}

      {/* معاينه الصوره */}
      {value ? (
        <div className="image-preview">
          <img src={value} alt="Course thumbnail preview" />
        </div>
      ) : (
        <p className="hint-text">No image selected.</p>
      )}

      <div className="image-actions">
        <input type="file" accept="image/*" onChange={handleFileChange} />
        {value && (
          <button
            type="button"
            className="btn-secondary"
            onClick={() => onChange("")}
          >
            Remove image
          </button>
        )}
      </div>
    </div>
  );
}

export default ImageUpload;