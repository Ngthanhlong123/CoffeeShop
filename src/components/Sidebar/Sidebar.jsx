import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import styles from "./Sidebar.module.css";

const Sidebar = ({ navItems }) => {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <div className={styles.sidebar}>
      {/* Logo */}
      <div className={styles.logo}>
        <span className={styles.logoText}>CoffeeShop</span>
        <i className="fa-solid fa-house"></i>
      </div>

      {/* Menu chính */}
      <div className={styles.wrapMenu}>
        {navItems.map((item, index) => (
          <NavLink
            key={index}
            to={item.path}
            onClick={() => setActiveIndex(index)}
            className={`${styles.wrapLink} ${activeIndex === index ? styles.active : ""
              }`}
          >
            <div className={styles.wrapIcon}>
              <i className={item.icon}></i>
            </div>
            <h3>{item.label}</h3>
          </NavLink>
        ))}
      </div>

      {/* Footer */}
      <div className={styles.footer}>
        <span className={styles.footerTitle}> © 2025 CoffeeShop </span>
      </div>

    </div>
  );
};

export default Sidebar;
