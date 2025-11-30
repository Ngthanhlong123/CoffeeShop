// ✅ Hàm format ngày giờ theo chuẩn Việt Nam (Asia/Ho_Chi_Minh)
export const formatDateTimeVN = (date) => {
  if (!date) return "—";

  try {
    const d = new Date(date);
    if (isNaN(d)) return "—";

    const dateStr = d.toLocaleDateString("vi-VN", {
      timeZone: "Asia/Ho_Chi_Minh",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });

    const timeStr = d.toLocaleTimeString("vi-VN", {
      timeZone: "Asia/Ho_Chi_Minh",
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });

    return `${dateStr} - ${timeStr}`;
  } catch (err) {
    console.error("Lỗi formatDateTimeVN:", err);
    return "—";
  }
};
