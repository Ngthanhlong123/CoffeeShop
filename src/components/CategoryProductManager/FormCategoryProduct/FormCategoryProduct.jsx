import React, { useEffect, useState } from "react";
import styles from "./FormCategoryProduct.module.css";

export default function FormCategoryProduct({ handleChange, data, handleSave, onClose, mode }) {

  const label = mode === "add" ? "Thêm" : mode === "edit" ? "Lưu" : "Xóa";

  return (
    <form onSubmit={handleSave} className={styles.panel}>
      {/* Header */}
      <div className={styles.header}>
        <h3 className={styles.title}>
          {mode === "add" ? "Thêm loại món mới" : " "}
          {mode === "edit" ? "Chỉnh sửa loại món" : " "}
          {mode === "delete" ? "Xoá loại món" : " "}
          <i className={`fa-solid fa-mug-saucer ${styles.titleIcon}`} />
        </h3>
      </div>

      <div className={styles.body}>
        <div className={styles.field}>
          <label htmlFor="tenloaimon" className={styles.label}>
            Tên loại món <span className={styles.required}>*</span>
          </label>
          <input
            required
            id="tenloaimon"
            name="tenloaimon"
            type="text"
            className={styles.input}
            placeholder={mode === "edit" ? data.tenloaimon : mode === "delete" ? data.tenloaimon : "Ví dụ: Cà phê, Trà sữa..."}
            disabled={mode === "delete"}
            readOnly={mode === "delete"}
            value={data.tenloaimon}
            onChange={mode === "add" || mode === "edit" ? handleChange : undefined}
          />
        </div>
      </div>

      {/* Footer
      <div className={styles.footer}>
        <button onClick={() => { onClose?.() }} type="button" className={styles.btnGhost}>Hủy</button>
        <button type="submit" className={styles.btnPrimary}>{label}</button>
      </div> */}

      <div className={styles.actionsBar}>
        <button type="button" className={styles.btnGhost}>Hủy</button>
        <button type="submit" className={`${styles.btnPrimary} ${mode === 'delete' ? styles.btnDelete : " "}`}>{label}</button>
      </div>
    </form>
  );
}
