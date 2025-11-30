import { useState } from "react";
import { supabase } from "../../config/supabaseConfig";
import styles from "./ResetPassword.module.css";
import { Link } from "react-router-dom";

export default function ResetPassword() {
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [msg, setMsg] = useState("");

  const handleReset = async (e) => {
    e.preventDefault();
    setMsg("");

    if (password.length < 6) return setMsg("Mật khẩu phải ≥ 6 ký tự");
    if (password !== password2) return setMsg("Mật khẩu nhập lại không khớp");

    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      setMsg("Lỗi đổi mật khẩu: " + error.message);
    } else {
      alert("Đổi mật khẩu thành công. Vui lòng đăng nhập lại.");
    }
  };

  return (
    <div className={styles.resetPage}>
      {/* ==== Slideshow Background ==== */}
      <div className={styles.slideshow}>
        <img className={styles.slide} src="/img/khonggianquan.jpg" />
        <img className={styles.slide} src="/img/khonggianquan3.jpg" />
        <img className={styles.slide} src="/img/khonggianquan4.jpg" />
      </div>

      {/* Overlay cho tối background */}
      <div className={styles.overlay}>
        <form className={styles.formBox} onSubmit={handleReset}>
          <h2 className={styles.title}>
            RESET PASSWORD
            <i style={{ marginLeft: 6 }} class="fa-solid fa-arrows-rotate"></i>
          </h2>

          <div className={styles.inputGroup}>
            <i className="fa-solid fa-lock"></i>
            <input
              type="password"
              placeholder="Mật khẩu mới"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className={styles.inputGroup}>
            <i className="fa-solid fa-lock"></i>
            <input
              type="password"
              placeholder="Nhập lại mật khẩu"
              value={password2}
              onChange={(e) => setPassword2(e.target.value)}
            />
          </div>

          <div className={styles.backLink}>
            <Link to={"/login"}>Quay lại trang đăng nhập</Link>
          </div>

          <button className={styles.btn}>Xác nhận đổi mật khẩu</button>
        </form>
      </div>
    </div>
  );
}
