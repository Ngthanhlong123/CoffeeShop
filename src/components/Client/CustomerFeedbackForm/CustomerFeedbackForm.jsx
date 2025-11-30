import React from "react";
import styles from "./CustomerFeedbackForm.module.css";

export default function CustomerFeedbackForm() {
  return (
    <section className={styles.banner}>
      <div className={styles.content}>
        <h3>Chia sẻ cảm nhận của bạn ❤️</h3>
        <p>
          Hãy để lại đánh giá hoặc góp ý để <b>CoffeeShop</b> mang đến trải nghiệm tốt hơn mỗi ngày.
        </p>

        <form className={styles.form}>
          <div className={styles.inputWrap}>
            <i className="fa-regular fa-envelope" />
            <input
              type="email"
              placeholder="Nhập email của bạn"
              className={styles.input}
            />
          </div>
          <button type="button" className={styles.button}>
            <i className="fa-solid fa-paper-plane" /> Gửi
          </button>
        </form>
      </div>

      {/* Hình trang trí hai bên */}
      <img src="/img/leftCoffee.png" alt="coffee beans left" className={styles.beansLeft} />
      <img src="/img/rightCoffee.png" alt="coffee beans right" className={styles.beansRight} />
    </section>
  );
}
