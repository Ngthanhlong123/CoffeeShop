import React from "react";
import styles from "./Login.module.css";
import { useState } from "react";
import { supabase, SUPABASE_URL, SUPABASE_HEADERS } from "../../../config/supabaseConfig";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleLogin = (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        supabase.auth
            .signInWithPassword({ email, password })
            .then(({ data, error }) => {
                if (error) throw new Error("Sai email hoặc mật khẩu!");
                const userId = data.user?.id;
                if (!userId) throw new Error("Không tìm thấy ID người dùng!");

                //Gọi API kiểm tra nhân viên tương ứng
                return fetch(
                    `${SUPABASE_URL}/rest/v1/nhanvien?select=*&id_nhanvien=eq.${userId}&limit=1`,
                    {
                        headers: {
                            ...SUPABASE_HEADERS,
                            Accept: "application/vnd.pgrst.object+json",
                        },
                    }
                ).then((res) => {
                    if (!res.ok) throw new Error("Không thể truy vấn bảng nhân viên!");
                    return res.json();
                });
            })
            .then((staff) => {
                if (!staff) throw new Error("Không tìm thấy thông tin nhân viên!");

                //Lưu thông tin tạm
                localStorage.setItem("supabase_user", JSON.stringify(staff));
                localStorage.setItem("staff_role", staff.role);

                if (staff.role === "manager" && staff.trangthai === "Da_kich_hoat") {
                    window.location.href = "/admin/";
                } else {
                    // window.location.href = "/khachhang";
                    alert("Bạn không có quyền truy cập trang quản trị")
                }
            })
            .catch((err) => {
                console.error("Lỗi đăng nhập:", err.message);
                alert(err.message);
            })
            .finally(() => setLoading(false));
    };


    return (
        <div className={styles.loginPage}>
            <div className={styles.slideshow}>
                <img src="/img/khonggianquan.jpg" alt="background 1" className={styles.slide} />
                <img src="/img/khonggianquan3.jpg" alt="background 2" className={styles.slide} />
                <img src="/img/khonggianquan4.jpg" alt="background 3" className={styles.slide} />
            </div>

            <div className={styles.overlay}>
                <div className={styles.formBox}>
                    <h2 className={styles.title}>
                        LOGIN
                    </h2>

                    <form className={styles.form} onSubmit={handleLogin}>
                        <div className={styles.inputGroup}>
                            <i className="fa-solid fa-envelope" />
                            <input
                                type="email"
                                placeholder="Email"
                                required
                                onChange={(e) => setEmail(e.target.value)}
                                autoComplete="off"
                                autoCorrect="off"
                                spellCheck="false"
                            />
                        </div>

                        <div className={styles.inputGroup}>
                            <i className="fa-solid fa-lock" />
                            <input
                                type="password"
                                placeholder="Mật khẩu"
                                required
                                onChange={(e) => setPassword(e.target.value)}
                                autoComplete="new-password"
                                autoCorrect="off"
                                spellCheck="false"
                            />
                        </div>

                        <button type="submit" className={styles.btn}>
                            Đăng nhập
                        </button>

                        <p className={styles.signupText}>
                            Chưa có tài khoản? <a href="#">Đăng ký ngay</a>
                        </p>
                    </form>
                </div>
            </div>
        </div>
    );
}
