import React from "react";
import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      {/* Top section */}
      <div className={styles.container}>
        {/* Column 1 – Brand */}
        <div className={`${styles.col} ${styles.brand}`}>
          <div className={styles.logoRow}>
            <i className="fa-solid fa-mug-hot" style={{ color: "#c48a3a", fontSize: 24 }} />
            <h3 className={styles.brandName}>CoffeeShop</h3>
          </div>
          <p className={styles.desc}>
            Rang thủ công – Hương vị chuẩn. Không gian ấm áp cho học tập, làm việc và gặp gỡ bạn bè.
          </p>

          <ul className={styles.contact}>
            <li><i className="fa-solid fa-location-dot" /> 140 Lê Trọng Tấn, Q.Tân Phú, TP.HCM</li>
            <li><i className="fa-solid fa-phone" /> 0909 000 111</li>
            <li><i className="fa-solid fa-envelope" /> hello@coffeeshop.vn</li>
          </ul>

          <div className={styles.socials}>
            <a href="#"><i className="fa-brands fa-facebook-f" /></a>
            <a href="#"><i className="fa-brands fa-instagram" /></a>
            <a href="#"><i className="fa-brands fa-x-twitter" /></a>
            <a href="#"><i className="fa-brands fa-linkedin-in" /></a>
            <a href="#"><i className="fa-brands fa-youtube" /></a>
          </div>
        </div>

        {/* Column 2 – Về chúng tôi */}
        <div className={styles.col}>
          <h4>Về chúng tôi</h4>
          <ul>
            <li><a href="#">Câu chuyện thương hiệu</a></li>
            <li><a href="#">Tuyển dụng</a></li>
            <li><a href="#">Hệ thống cửa hàng</a></li>
            <li><a href="#">Liên hệ</a></li>
          </ul>
        </div>

        {/* Column 3 – Dịch vụ */}
        <div className={styles.col}>
          <h4>Dịch vụ</h4>
          <ul>
            <li><a href="#">Order trước</a></li>
            <li><a href="#">Giao hàng tận nơi</a></li>
            <li><a href="#">Thẻ thành viên</a></li>
            <li><a href="#">Ưu đãi doanh nghiệp</a></li>
          </ul>
        </div>

        {/* Column 4 – Chính sách */}
        <div className={styles.col}>
          <h4>Chính sách</h4>
          <ul>
            <li><a href="#">Điều khoản sử dụng</a></li>
            <li><a href="#">Chính sách bảo mật</a></li>
            <li><a href="#">Cookies</a></li>
            <li><a href="#">Hoàn/Đổi trả</a></li>
          </ul>
        </div>

        {/* Column 5 – Giờ mở cửa */}
        <div className={styles.col}>
          <h4>Giờ mở cửa</h4>
          <ul className={styles.hours}>
            <li><span>Thứ 2–6:</span><span>07:00 – 22:00</span></li>
            <li><span>Thứ 7:</span><span>07:00 – 23:00</span></li>
            <li><span>CN & Lễ:</span><span>08:00 – 22:00</span></li>
          </ul>
        </div>
      </div>

      {/* Bottom section */}
      <div className={styles.bottomBar}>
        <p>© {new Date().getFullYear()} <b>CoffeeShop</b> — All rights reserved.</p>
        <div className={styles.bottomLinks}>
          <a href="#">Sitemap</a>
          <a href="#">Trợ giúp</a>
          <a href="#">Báo lỗi</a>
        </div>
      </div>
    </footer>
  );
}
