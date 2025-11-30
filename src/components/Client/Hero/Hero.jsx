import React from "react";
import { Link } from "react-router-dom";
import styles from "./Hero.module.css";

export default function Hero() {
  return (
    <section className={styles.hero}>
      <div className={styles.overlay}>
        <div className={styles.container}>
          <div className={styles.navbar}>
            <h5 className={styles.logo}>CoffeeShop</h5>
            <ul className={styles.items}>
              <li className={styles.item}>Home</li>
              <li className={styles.item}>Coffee</li>
              <li className={styles.item}>Bakery</li>
              <li className={styles.item}>Shop</li>
              <li className={styles.item}>About</li>

              {/* Dùng Link thay cho <li> để điều hướng */}
              <li className={styles.item}>
                <Link to="/login" className={styles.link}>Login</Link>
              </li>
            </ul>
          </div>

          <div className={styles.contentWrapper}>
            <div className={styles.content}>
              <h5>WELCOME</h5>
              <h1>We serve the richest coffee in the city!</h1>
              <p>
                Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor.
              </p>
              <button className={styles.btnOderNow}>Order Now</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
