import { useState } from "react";
import styles from "./CustomerForm.module.css";
import { supabase, SUPABASE_URL, SUPABASE_HEADERS } from "../../config/supabaseConfig";
import Select from "react-select";

export default function CustomerForm({ mode = "edit", data = {}, onClose, onSuccess }) {

    const [fullname, setFullname] = useState(data.tenkh || "");
    const [email, setEmail] = useState(data.email || "");
    const [phone, setPhone] = useState(data.sdt || "");

    const sendPasswordReset = async () => {
        if (!email.trim()) return alert("Không có email để gửi!");

        const { error } = await supabase.auth.resetPasswordForEmail(email, {
            redirectTo: `${window.location.origin}/reset-password`,
        });

        if (error) return alert("Lỗi: " + error.message);
        alert("Đã gửi email đổi mật khẩu cho " + email);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const cleanPhone = phone.replace(/\D/g, "");

        if (!fullname.trim()) return alert("Họ tên không được trống!");
        if (!email.trim()) return alert("Email không được trống!");

        const payload = {
            tenkh: fullname,
            email,
            sdt: cleanPhone,
        };

        const result = await fetch(
            `${SUPABASE_URL}/rest/v1/khachhang?id_khachhang=eq.${data.id_khachhang}`,
            {
                method: "PATCH",
                headers: {
                    ...SUPABASE_HEADERS,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            }
        );

        if (!result.ok) return alert("Lỗi cập nhật khách hàng!");

        alert("Cập nhật thành công!");
        onSuccess?.();
        onClose?.();
    };

    return (
        <div className={styles.wrap}>
            <h2 className={styles.title}>Sửa thông tin khách hàng</h2>

            <form className={styles.form} onSubmit={handleSubmit}>

                {/* Họ tên */}
                <div className={styles.field}>
                    <label className={styles.label}>
                        Họ và tên <span className={styles.required}>*</span>
                    </label>
                    <input
                        className={styles.input}
                        value={fullname}
                        onChange={(e) => setFullname(e.target.value)}
                        placeholder="Nhập họ tên"
                    />
                </div>

                {/* Email */}
                <div className={styles.field}>
                    <label className={styles.label}>
                        Email <span className={styles.required}>*</span>
                    </label>
                    <input
                        type="email"
                        className={styles.input}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="VD: example@gmail.com"
                    />
                </div>

                {/* Số điện thoại */}
                <div className={styles.field}>
                    <label className={styles.label}>Số điện thoại</label>
                    <input
                        className={styles.input}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="0123456789"
                    />
                </div>

                {/* Actions */}
                <div className={styles.actions}>
                    <button type="button" className={styles.btnGhost} onClick={onClose}>
                        Hủy
                    </button>
                    <button type="submit" className={styles.btnPrimary}>
                        Lưu thay đổi
                    </button>
                </div>
            </form>
        </div>
    );
}
