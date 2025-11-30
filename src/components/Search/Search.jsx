import React from "react";
import styles from "./Search.module.css";

const SearchBox = () => {
  return (
    <div className={styles.searchWrapper}>
      <i className={`fa-solid fa-magnifying-glass ${styles.icon}`}></i>
      <input
        type="text"
        placeholder="Tìm kiếm sản phẩm..."
        className={styles.input}
      />
    </div>
  );
};

export default SearchBox;
