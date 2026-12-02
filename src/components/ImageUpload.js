import React, { useState, useRef } from "react";
import { API_URL } from "../utils/api";

const MAX_SIZE_MB = 5;

// ارفع الصوره على السيرفر وارجع اللينك بتاعها
async function uploadImage(file) {
  const data = new FormData();
  data.append("image", file);

  let res;
  try {
    res = await fetch(`${API_URL}/upload`, { method: "POST", body: data });
  } catch {
    throw new Error("Could not reach the server. Is the backend running?");
  }

  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.message || "Image upload failed.");
  return json.url;
}

// رفع صوره + معاينه (preview) + حذفها
// value = لينك الصوره الحالي | onChange(url) بيتنادى بعد الرفع
// variant: "thumb" (كورس) او "avatar" (بروفايل)
function ImageUpload({
  value,
  onChange,
  label = "Course Thumbnail",
  variant = "thumb",
  onUploadingChange,
}) {
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef(null);

  const setBusy = (state) => {
    setUploading(state);
    if (onUploadingChange) onUploadingChange(state);
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    // عشان اقدر اختار نفس الملف تاني
    e.target.value = "";
    if (!file) return;

    // لازم ملف صوره
    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file (JPG, PNG, ...).");
      return;
    }

    // حجم الصوره
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      setError(`Image is too large. Maximum size is ${MAX_SIZE_MB} MB.`);
      return;
    }

    setError("");
    setBusy(true);
    try {
      const url = await uploadImage(file);
      onChange(url);
    } catch (err) {
      setError(err.message || "Image upload failed.");
    } finally {
      setBusy(false);
    }
  };

  const isAvatar = variant === "avatar";

  return (
    <div className="form-group">
      <span className="field-label">{label}</span>

      {error && <div className="alert-box error-box">{error}</div>}

      {/* معاينه الصوره */}
      {value ? (
        <div
          className="image-preview"
          style={
            isAvatar
              ? {
                  width: 96,
                  height: 96,
                  borderRadius: "50%",
                  overflow: "hidden",
                  margin: "8px 0",
                }
              : undefined
          }
        >
          <img
            src={value}
            alt={`${label} preview`}
            style={
              isAvatar
                ? { width: "100%", height: "100%", objectFit: "cover" }
                : undefined
            }
          />
        </div>
      ) : (
        <p className="hint-text">No image selected.</p>
      )}

      <div className="image-actions">
        {/* الانبوت مخفي، والزرار هو اللي بيفتحه */}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          style={{ display: "none" }}
        />
        <button
          type="button"
          className="btn-secondary"
          onClick={() => inputRef.current && inputRef.current.click()}
          disabled={uploading}
        >
          {uploading ? "Uploading..." : value ? "Change image" : "Upload image"}
        </button>
        {value && !uploading && (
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
