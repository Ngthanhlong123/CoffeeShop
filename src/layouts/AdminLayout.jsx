import React from "react";
import { Outlet, Navigate } from "react-router-dom";
import styles from "../assets/Grid.module.css";
import Sidebar from "../components/Sidebar/Sidebar";
import Header from "../components/Header/Header";

const navItems = [
  { label: "Tổng quan", path: "/admin/home", icon: "fa-solid fa-chart-line" },
  { label: "Món", path: "/admin/mon", icon: "fa-solid fa-mug-saucer" },
  { label: "Bàn", path: "/admin/ban", icon: "fa-solid fa-chair" },
  { label: "Nhân viên", path: "/admin/nhanvien", icon: "fa-solid fa-user-tie" },
  { label: "Đơn hàng", path: "/admin/donhang", icon: "fa-solid fa-file-invoice-dollar" },
  { label: "Khách hàng", path: "/admin/khachhang", icon: "fa-solid fa-user" },
  { label: "Khuyến mãi", path: "/admin/khuyenmai", icon: "fa-solid fa-ticket" },
  { label: "Đánh giá sản phẩm", path: "/admin/danhgia", icon: "fa-solid fa-comment" },
  { label: "Lịch sử thay đổi điểm", path: "/admin/lichsudiem", icon: "fa-solid fa-clock-rotate-left" },
];
export default function AdminLayout() {
  return (
    <div className={styles.container} style={{ height: "100vh", overflow: "hidden" }}>
      <div className={`${styles.row} ${styles["row-no-gutter"]}`}>
        <div className={`${styles.col} ${styles["col-no-gutter"]} ${styles["col-2"]}`}>
          <Sidebar navItems={navItems}/>
        </div>
        <div className={`${styles.col} ${styles["col-no-gutter"]} ${styles["col-10"]}`}>
          <Header />
          <main style={{ overflowY: "auto", overflowX: "hidden", height: "calc(100vh - 60px)" }}>
            {/*Outlet sẽ render các trang con như Dashboard, ProductPage, ... */}
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
