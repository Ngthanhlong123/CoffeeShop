import React from "react";
import styles from "./Loading.module.css";

/* Overlay toàn màn hình */
export function Loading({ show = false }) {
  if (!show) return null;
  return (
    <div className={styles.overlay} role="status" aria-live="polite" aria-busy="true">
      <div className={styles.loader} />
      <div className={styles.text}>Đang tải…</div>
    </div>
  );
}

/* Dim vùng nội dung khi loading */
export function Dimmer({ show = false, children }) {
  return <div className={show ? styles.dimContent : undefined}>{children}</div>;
}
