// components/ConfirmDelete/ConfirmDelete.jsx
import styles from "./ConfirmDelete.module.css";

const ConfirmDelete = ({ onCancel, onConfirm }) => {
    return (
        <div className={styles.box}>
            <div className={styles.iconWrap}>
                <i className="fa-solid fa-triangle-exclamation"></i>
            </div>

            <h3 className={styles.title}>Xác nhận xoá</h3>
            <p className={styles.sub}>
                Bạn có chắc chắn muốn xoá mục này?<br />
                Hành động này không thể hoàn tác.
            </p>

            <div className={styles.btnWrap}>
                <button className={styles.cancelBtn} onClick={onCancel}>
                    <i className="fa-solid fa-xmark"></i> Hủy
                </button>

                <button className={styles.deleteBtn} onClick={onConfirm}>
                    <i className="fa-solid fa-trash"></i> Xóa
                </button>
            </div>
        </div>
    );
};

export default ConfirmDelete;
