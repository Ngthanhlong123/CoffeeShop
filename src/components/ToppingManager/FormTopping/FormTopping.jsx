import React from "react";
import styles from "./FormTopping.module.css";

export default function FormTopping({ mode, handleChange, data, handleSave, onClose }) {

    const label = mode === "add" ? "Thêm" : mode === "edit" ? "Lưu" : "Xóa";

    return (
        <form className={styles.panel} onSubmit={handleSave}>
            {/* Header */}
            <div className={styles.header}>
                <h3 className={styles.title}>
                    {mode === "add" ? "Thêm topping mới" : " "}
                    {mode === "edit" ? "Chỉnh sửa topping" : " "}
                    {mode === "delete" ? "Xoá topping" : " "}
                    <i className={`fa-solid fa-mug-saucer ${styles.titleIcon}`} />
                </h3>
            </div>

            {/* Body */}
            <div className={styles.body}>
                <div className={styles.field}>
                    <label htmlFor="tentopping" className={styles.label}>
                        Tên Topping <span className={styles.required}>*</span>
                    </label>
                    <input
                        required
                        id="tentopping"
                        name="tentopping"
                        type="text"
                        className={styles.input}
                        placeholder={mode === "edit" ? data.tentopping : mode === "delete" ? data.tentopping : "Ví dụ: Kem, Trân châu..."}
                        value={data.tentopping}
                        onChange={mode === "add" || mode === "edit" ? handleChange : undefined}
                        readOnly={mode === "delete"}
                        disabled={mode === "delete"}
                    />
                </div>

                <div className={styles.field}>
                    <label htmlFor="giatang" className={styles.label}>
                        Giá <span className={styles.required}>*</span>
                    </label>
                    <input
                        required
                        id="giatang"
                        name="giatang"
                        type="number"
                        min="0"
                        step="1000"
                        className={styles.input}
                        placeholder={mode === "edit" ? data.giatang : mode === "delete" ? data.giatang : "Ví dụ: 10000, 20000..."}
                        value={data.giatang}
                        onChange={mode === "add" || mode === "edit" ? handleChange : undefined}
                        readOnly={mode === "delete"}
                        disabled={mode === "delete"}
                    />
                </div>

                <div className={styles.field}>
                    <label htmlFor="trangthai" className={styles.label}>
                        Trạng thái <span className={styles.required}>*</span>
                    </label>
                    <select
                        required
                        id="trangthai"
                        name="trangthai"
                        className={styles.input}
                        value={data.trangthai}   // hiển thị giá trị hiện tại
                        onChange={mode === "add" || mode === "edit" ? handleChange : undefined}
                        disabled={mode === "delete"}
                    >
                        <option value="true">Đang bán</option>
                        <option value="false">Ngưng bán</option>
                    </select>
                </div>
            </div>

            {/* Actions */}
            <div className={styles.actionsBar}>
                <button onClick={onClose} type="button" className={styles.btnGhost}>Hủy</button>
                <button type="submit" className={`${styles.btnPrimary} ${mode === 'delete' ? styles.btnDelete : " "}`}>{label}</button>
            </div>
        </form>
    );
}
