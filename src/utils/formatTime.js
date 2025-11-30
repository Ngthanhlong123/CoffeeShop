export const formatTime = (t) => {
  if (!t) return ""; // tránh lỗi nếu null
  const [h, m] = t.split(":").map(Number);

  // Đảm bảo luôn có 2 chữ số giờ & phút
  const hh = h.toString().padStart(2, "0");
  const mm = m.toString().padStart(2, "0");

  return `${hh}:${mm}`;
};
