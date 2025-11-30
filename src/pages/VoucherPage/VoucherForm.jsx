import { useState } from "react";
import styles from "./VoucherForm.module.css";
import { supabase, SUPABASE_URL, SUPABASE_HEADERS } from "../../config/supabaseConfig";
import Select from "react-select";


export default function VoucherForm({ mode = "create", data = {}, onClose, onSuccess }) {

    const [nameVoucher, setNameVoucher] = useState(data.ten_voucher || "");
    const [percent, setPercent] = useState(data.phantram_giam || "");
    const [point, setPoint] = useState(data.diem_doi || "");
    const [status, setStatus] = useState(
        data.trangthai === true || data.trangthai === "TRUE"
            ? "TRUE"
            : data.trangthai === false || data.trangthai === "FALSE"
                ? "FALSE"
                : ""   // mode create
    );


    const statusOption = [
        {
            value: "TRUE",
            label: (
                <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 14 }}>
                    <img src="/img/active.png" className={styles.rs__img} />
                    Kích hoạt
                </div>
            ),
        },
        {
            value: "FALSE",
            label: (
                <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 14 }}>
                    <img src="/img/notactive.png" className={styles.rs__img} />
                    Hủy kích hoạt
                </div>
            ),
        },
    ]

    // =============== SUBMIT FORM ===============
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!nameVoucher.trim()) return alert("Tên voucher không được để trống!");
        if (percent === "" || percent === null || percent === undefined) {
            alert("Phần trăm giảm không được để trống!");
            return;
        }
        if (point === "" || point === null || point === undefined) {
            alert("Điểm không được để trống!");
            return;
        }

        // CREATE MODE ===========================
        if (mode === "create") {
            const now = new Date();             // ngày tạo
            const expireDate = new Date(now);   // copy
            expireDate.setMonth(now.getMonth() + 1);  // +1 month
            const ngayhethan = expireDate.toISOString().split("T")[0];

            fetch(`${SUPABASE_URL}/rest/v1/voucher`, {
                method: "POST",
                headers: {
                    ...SUPABASE_HEADERS,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    ten_voucher: nameVoucher,
                    phantram_giam: percent,
                    diem_doi: point,
                    trangthai: status === "TRUE",
                    ngayhethan: ngayhethan
                }),
            })
                .then((res) => {
                    if (!res.ok)
                        throw new Error("Tạo voucher thất bại!");
                    return true;
                })
                .then(() => {
                    onClose?.();
                    onSuccess?.();
                    alert("Tạo voucher thành công");
                    return;
                })
                .catch((err) => {
                    console.error(err);
                    alert("Không thể tạo voucher!");
                    return;
                });
        }

        // EDIT MODE ===========================
        const result = await fetch(
            `${SUPABASE_URL}/rest/v1/voucher?id_voucher=eq.${data.id_voucher}`,
            {
                method: "PATCH",
                headers: {
                    ...SUPABASE_HEADERS,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    ten_voucher: nameVoucher,
                    phantram_giam: percent,
                    diem_doi: point,
                    trangthai: status === "TRUE"
                }),
            }
        );

        if (!result.ok) {
            alert("Lỗi cập nhật voucher!");
            return;
        }

        alert("Cập nhật thành công!");
        onSuccess?.();
        onClose?.();
    };

    return (
        <div className={styles.wrap}>
            <h2 className={styles.title}>
                {mode === "create" ? "Tạo Mã giảm giá" : "Sửa thông tin mã giảm"}
            </h2>

            <form className={styles.form} onSubmit={handleSubmit}>

                {/* Tên voucher */}
                <div className={styles.field}>
                    <label className={styles.label}>
                        Tên mã giảm <span className={styles.required}>*</span>
                    </label>
                    <input
                        className={styles.input}
                        value={nameVoucher}
                        onChange={(e) => setNameVoucher(e.target.value)}
                    />
                </div>

                {/* Phần trăm giảm */}
                <div className={styles.field}>
                    <label className={styles.label}>
                        Phần trăm giảm <span className={styles.required}>*</span>
                    </label>
                    <input
                        className={styles.input}
                        value={percent}
                        onChange={(e) => setPercent(e.target.value)}
                        placeholder="VD: 10"
                    />
                </div>

                {/* Điểm đổi */}
                <div className={styles.field}>
                    <label className={styles.label}>
                        Điểm <span className={styles.required}>*</span>
                    </label>
                    <input
                        className={styles.input}
                        value={point}
                        onChange={(e) => setPoint(e.target.value)}
                    />
                </div>

                <div className={styles.field}>
                    <label className={styles.label}>Trạng thái</label>
                    <Select
                        options={statusOption}
                        value={statusOption.find((op) => op.value === status) || null}
                        onChange={(op) => setStatus(op.value)}
                        className="rs__select"
                        placeholder="--- Kích hoạt Voucher ---"
                    />
                </div>

                <div className={styles.actions}>
                    <button type="button" onClick={onClose} className={styles.btnGhost}>Hủy</button>
                    <button type="submit" className={styles.btnPrimary}>
                        {mode === "create" ? "Tạo voucher" : "Lưu thay đổi"}
                    </button>
                </div>
            </form>
        </div>
    );
}
