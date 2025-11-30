import { useState } from "react";
import styles from "./StaffForm.module.css";
import { supabase, SUPABASE_URL, SUPABASE_HEADERS } from "../../config/supabaseConfig";
import Select from "react-select";


export default function StaffForm({ mode = "create", data = {}, onClose, onSuccess }) {

    const [fullname, setFullname] = useState(data.hoten || "");
    const [email, setEmail] = useState(data.email || "");
    const [password, setPassword] = useState("");
    const [phone, setPhone] = useState(data.sdt || "");
    const [position, setPosition] = useState(data.vitrilam || "");
    const [role, setRole] = useState(data.role || "staff");
    const [status, setStatus] = useState(data.trangthai || "");

    const positionOptions = [
        {
            value: "Nhân viên phục vụ",
            label: (
                <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 14 }}>
                    <img src="/img/nhanvienphache.png" className={styles.rs__img} />
                    Nhân viên phục vụ
                </div>
            ),
        },
        {
            value: "Nhân viên pha chế",
            label: (
                <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 14 }}>
                    <img src="/img/nhanvienphache.png" className={styles.rs__img} />
                    Nhân viên pha chế
                </div>
            ),
        },
    ];

    const statusOptions = [
        {
            value: "Da_kich_hoat",
            label: (
                <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 14 }}>
                    <img src="/img/active.png" className={styles.rs__img} />
                    Đã kích hoạt
                </div>
            ),
        },
        {
            value: "Chua_kich_hoat",
            label: (
                <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 14 }}>
                    <img src="/img/notactive.png" className={styles.rs__img} />
                    Chưa kích hoạt
                </div>
            ),
        },
        {
            value: "Da_nghi_viec",
            label: (
                <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 14 }}>
                    <img src="/img/out.png" className={styles.rs__img} />
                    Đã nghỉ việc
                </div>
            ),
        },
    ]

    const staffOption = [
        {
            value: "manager",
            label: (
                <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 14 }}>
                    <img src="/img/manager.png" className={styles.rs__img} />
                    Nhân viên quản trị
                </div>
            ),
        },
        {
            value: "staff",
            label: (
                <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 14 }}>
                    <img src="/img/staff.png" className={styles.rs__img} />
                    Nhân viên thường
                </div>
            ),
        },
    ]

    // =============== SUBMIT FORM ===============
    const handleSubmit = async (e) => {
        e.preventDefault();

        const cleanPhone = phone.replace(/\D/g, "");

        if (!fullname.trim()) return alert("Họ tên không được để trống!");
        if (!email.trim()) return alert("Email không được để trống!");

        // CREATE MODE ===========================
        if (mode === "create") {
            if (password.length < 6) return alert("Mật khẩu phải ≥ 6 ký tự!");

            console.log(cleanPhone, status, email)

            const { error } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    emailRedirectTo: "about:blank",
                    data: {
                        fullname,
                        phone: cleanPhone,
                        position,
                        role: "staff",
                        status: status
                    },
                },
            });
            
            if (error) return alert(error.message);

            // ⭐ Ngăn auto-login: XÓA session của user vừa tạo
            await supabase.auth.signOut();


            alert("Tạo tài khoản nhân viên thành công!");
            onSuccess?.();
            onClose?.();
            return;
        }

        // EDIT MODE ===========================
        const result = await fetch(
            `${SUPABASE_URL}/rest/v1/nhanvien?id_nhanvien=eq.${data.id_nhanvien}`,
            {
                method: "PATCH",
                headers: {
                    ...SUPABASE_HEADERS,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    hoten: fullname,
                    email,
                    sdt: cleanPhone,
                    vitrilam: position,
                    role,
                    trangthai: status,
                }),
            }
        );

        if (!result.ok) {
            alert("Lỗi cập nhật nhân viên!");
            return;
        }

        alert("Cập nhật thành công!");
        onSuccess?.();
        onClose?.();
    };

    return (
        <div className={styles.wrap}>
            <h2 className={styles.title}>
                {mode === "create" ? "Tạo tài khoản nhân viên" : "Sửa thông tin nhân viên"}
            </h2>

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
                    />
                </div>

                {/* Email */}
                <div className={styles.field}>
                    <label className={styles.label}>Email *</label>
                    <input
                        type="email"
                        className={styles.input}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                </div>

                {/* Mật khẩu */}
                <div className={styles.field}>
                    <label className={styles.label}>
                        {mode === "create" ? "Mật khẩu tạm *" : "Gửi email reset password"}
                    </label>

                    {/* CREATE MODE → hiện input mật khẩu */}
                    {mode === "create" && (
                        <input
                            type="password"
                            className={styles.input}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Ít nhất 8 ký tự"
                        />
                    )}
                </div>


                {/* Số điện thoại */}
                <div className={styles.field}>
                    <label className={styles.label}>Số điện thoại</label>
                    <input
                        className={styles.input}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                    />
                </div>

                {/* Chức danh */}
                <div className={styles.field}>
                    <label className={styles.label}>Vị trí công việc</label>
                    <Select
                        options={positionOptions}
                        value={positionOptions.find((op) => op.value === position)}
                        onChange={(op) => setPosition(op.value)}
                        className="rs__select"
                        placeholder="--- Chọn vị trí công việc ---"
                    />
                </div>

                {/* Role */}
                {mode === "edit" && (
                    <div className={styles.field}>
                        <label className={styles.label}>Loại tài khoản</label>
                        <Select
                            options={staffOption}
                            value={staffOption.find((op) => op.value === role)}
                            onChange={(op) => setRole(op.value)}
                            className="rs__select"
                            placeholder="--- Chọn role ---"
                        />
                    </div>
                )}

                <div className={styles.field}>
                    <label className={styles.label}>Trạng thái</label>
                    <Select
                        options={statusOptions}
                        value={statusOptions.find((op) => op.value === status)}
                        onChange={(op) => setStatus(op.value)}
                        className="rs__select"
                        placeholder="--- Kích hoạt tài khoản ---"
                    />
                </div>

                {mode === "create" && (
                    <div>
                        <div className={styles.note}>
                            <span className={styles.dot}></span> Note:
                        </div>
                        <div className={styles.contentNote}>
                            - Nhân viên sẽ đăng nhập bằng email cá nhân đã đăng ký.
                            <div style={{ height: 4 }} />
                            - Nếu nhân viên quên mật khẩu sẽ gửi link reset-password đến email cá nhân đó
                        </div>
                    </div>
                )}

                <div className={styles.actions}>
                    <button type="button" onClick={onClose} className={styles.btnGhost}>Hủy</button>
                    <button type="submit" className={styles.btnPrimary}>
                        {mode === "create" ? "Tạo nhân viên" : "Lưu thay đổi"}
                    </button>
                </div>
            </form>
        </div>
    );
}
