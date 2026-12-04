// عنوان الباك اند: من متغير البيئة (وقت الرفع أونلاين) او localhost وقت التطوير
export const API_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000/api";