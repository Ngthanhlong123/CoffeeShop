import React, { useState, useRef, useEffect, useContext } from "react";
import BtnAction from "../BtnAction/BtnAction";
import styles from "./Header.module.css";
import { useLocation } from "react-router-dom";
import { SearchContext } from "../../context/SearchContext";
import { supabase, SUPABASE_HEADERS, SUPABASE_URL } from "../../config/supabaseConfig";
import ReportModal from "../ReportModal/ReportModal";
import { exportRevenueDayToExcel } from "../../utils/revenueDay";
import { exportRevenueWeekToExcel } from "../../utils/revenueWeek";
import { exportRevenueMonthToExcel } from "../../utils/revenueMonth";
import TakeAwayOrderContent from "../TakeAwayOrderContent/TakeAwayOrderContent";

const pageTitles = {
  "/admin/home": "Thống kê",
  "/admin/mon": "Quản lý món",
  "/admin/loaimon": "Quản lý loại món",
  "/admin/topping": "Quản lý topping",
  "/admin/ban": "Quản lý bàn",
  "/admin/nhanvien": "Quản lý nhân viên",
  "/admin/calam": "Quản lý ca làm",
  "/admin/donhang": "Quản lý đơn hàng",
  "/admin/khuyenmai": "Quản lý khuyến mãi",
  "/admin/donhang": "Quản lý đơn hàng",
  "/admin/khachhang": "Quản lý khách hàng",
  "/admin/danhgia": "Quản lý đánh giá",
  "/admin/lichsudiem": "Quản lý lich sử điểm",
};


const Header = () => {
  const { pathname } = useLocation();
  const title = pageTitles[pathname] || "Trang quản trị";
  const { searchValue, setSearchValue } = useContext(SearchContext);
  const [staff, setStaff] = useState({});
  const [notifCount] = useState(5);

  /* Lấy user */
  useEffect(() => {
    supabase.auth.getUser()
      .then(({ data }) => {
        const uid = data.user?.id;
        if (!uid) return null;

        return fetch(`${SUPABASE_URL}/rest/v1/nhanvien?select=*&id_nhanvien=eq.${uid}&limit=1`, {
          headers: {
            ...SUPABASE_HEADERS,
            Accept: "application/vnd.pgrst.object+json",
          },
        });
      })
      .then(res => res && res.json())
      .then(data => data && setStaff(data))
      .catch(err => console.error("Lỗi lấy nhân viên:", err));
  }, []);

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();

      if (error) {
        alert("Đăng xuất thất bại: " + error.message);
        return;
      }

      // Xóa thông tin user ở localStorage nếu bạn có lưu
      localStorage.removeItem("supabase_user");
      localStorage.removeItem("staff_role");

      // Chuyển về trang login hoặc trang chủ
      window.location.href = "/";
    } catch (err) {
      console.error("Lỗi đăng xuất:", err);
      alert("Có lỗi xảy ra khi đăng xuất!");
    }
  };

  return (
    <header className={styles.header}>
      {/* LEFT */}
      <div className={styles.left}>
        <div className={styles.breadcrumb}>
          <i className="fa-solid fa-location-dot"></i>

          <span className={styles.root}>Trang</span>
          <span className={styles.separator}>/</span>
          <span className={styles.page}>{title}</span>
        </div>
      </div>

      {/* RIGHT */}
      <div className={styles.right}>
        {/* Search box */}
        <div className={styles.searchBox}>
          <i className={`fa-solid fa-magnifying-glass ${styles.searchIcon}`}></i>
          <input
            className={styles.searchInput}
            type="text"
            placeholder="Tìm nhanh..."
            value={searchValue}
            onChange={e => setSearchValue(e.target.value)}
          />
        </div>

        <BtnAction
          className={styles.btnBooking}
          icon={`fa-solid fa-clone`}
          title={"Đặt món"}
          modalContent={({ onClose }) => (
            <TakeAwayOrderContent onClose={onClose} />
          )}
        />

        {/* Bell */}
        <button className={`${styles.iconBtn} ${styles.btnBell}`}>
          <i className="fa-solid fa-bell"></i>
          {notifCount > 0 && <span className={styles.badge}>{notifCount}</span>}
        </button>

        {/* Print */}
        <BtnAction
          icon={"fa-solid fa-print"}
          className={`${styles.iconBtn} ${styles.btnGear}`}
          modalContent={({ onClose }) => (
            <ReportModal
              onPrintDay={exportRevenueDayToExcel}
              onPrintWeek={exportRevenueWeekToExcel}
              onPrintMonth={exportRevenueMonthToExcel}
              onClose={onClose}
            />
          )}
        />

        {/* User */}
        <div className={styles.user}>
          <button className={styles.userBtn}>
            <div className={styles.wrapAvatar}>
              <img src={staff.anhdaidien} alt="Avatar" />
            </div>

            <div className={styles.wrapInfo}>
              <h5 className={styles.userName}>{staff.hoten}</h5>
              <span style={{ textAlign: 'left' }} className={styles.userRole}>{staff.role}</span>
            </div>

            <i className={`fa-solid fa-chevron-down ${styles.chev}`}></i>
          </button>

          <div className={styles.dropdown}>
            <button className={styles.dropItem}>
              <i className="fa-solid fa-user"></i>
              Thông tin cá nhân
            </button>

            <div className={styles.dropDivider}></div>

            <button className={`${styles.dropItem} ${styles.logout}`} onClick={handleLogout}>
              <i className="fa-solid fa-right-from-bracket"></i>
              Đăng xuất
            </button>
          </div>
        </div>

      </div>
    </header>
  );
};

export default Header;
