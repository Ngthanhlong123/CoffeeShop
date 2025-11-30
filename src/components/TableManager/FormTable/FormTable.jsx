import styles from './FormTable.module.css';

const FormTable = ({ mode, handleSave, onClose, data}) => {
    const label = mode === "add" ? "Thêm" : mode === "edit" ? "Lưu" : "Xóa";
    return (
        <>
            <form className={styles.panel} onSubmit={handleSave}>
                {/* Header */}
                <div className={styles.header}>
                    <h3 className={styles.title}>
                        {mode === "add" ? "Thêm bàn mới" : " "}
                        {mode === "edit" ? "Chỉnh sửa bàn" : " "}
                        {mode === "delete" ? "Xoá bàn" : " "}
                        <i className={`fa-solid fa-mug-saucer ${styles.titleIcon}`} />
                    </h3>
                </div>

                {/* Body */}
                <div className={styles.body}>
                    <div className={styles.field}>
                        <label htmlFor="tentopping" className={styles.label}>
                            Số bàn <span className={styles.required}>*</span>
                        </label>
                        <input
                            required
                            id="soban"
                            name="soban"
                            type="number"
                            min="1"
                            step="1"
                            className={styles.input}
                            placeholder="1, 2, 3..."
                            defaultValue={mode === "edit" || mode === "delete" ? (data?.soban ?? "") : ""}
                        />
                    </div>

                    <div className={styles.field}>
                        <label htmlFor="trangthai" className={styles.label}>
                            Trạng thái <span className={styles.required}>*</span>
                        </label>

                        <select
                            key={data?.trangthai ?? "empty"}
                            required
                            id="trangthai"
                            name="trangthai"
                            className={styles.input}
                            defaultValue={mode === "edit" || mode === "delete" ? (data?.trangthai ?? "Trống") : "Trống"}
                        >
                            <option value="Trống">Trống</option>
                            <option value="Có khách">Có khách</option>
                            <option value="Đặt trước">Đặt trước</option>
                            <option value="Khóa">Khóa</option>
                        </select>
                    </div>

                    <div className={styles.field}>
                        <label htmlFor="loaiban" className={styles.label}>
                            Loại bàn <span className={styles.required}>*</span>
                        </label>

                        <select
                            key={data?.loaiban ?? "empty"}
                            required
                            id="loaiban"
                            name="loaiban"
                            className={styles.input}
                            defaultValue={mode === "edit" || mode === "delete" ? (data?.loaiban ?? "") : ""}
                        >
                            <option value="Bàn 2 người">Bàn 2 người</option>
                            <option value="Bàn 4 người">Bàn 4 người</option>
                            <option value="Bàn 6 người">Bàn 6 người</option>
                        </select>
                    </div>
                </div>

                {/* Actions */}
                <div className={styles.actionsBar}>
                    <button onClick={onClose} type="button" className={styles.btnGhost}>Hủy</button>
                    <button type="submit" className={`${styles.btnPrimary} ${mode === 'delete' ? styles.btnDelete : " "}`}>{label}</button>
                </div>
            </form>
        </>
    );
}

export default FormTable;