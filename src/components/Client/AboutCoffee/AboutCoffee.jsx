import React from "react";
import styles from "./AboutCoffee.module.css";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";

export default function AboutCoffee() {
  return (
    <section className={styles.section} aria-label="About Coffee">
      <div className={styles.container}>
        {/* --- Box trái: Carousel ảnh không gian quán --- */}
        <div className={styles.leftBox}>
          <Swiper
            modules={[Autoplay, Pagination]}
            spaceBetween={30}
            slidesPerView={1}
            pagination={{ clickable: true }}
            autoplay={{
              delay: 3000,
              disableOnInteraction: false,
            }}
            loop
            className={styles.swiper}
          >
            <SwiperSlide>
              <img src="/img/khonggianquan.jpg" alt="Không gian 1" />
            </SwiperSlide>
            <SwiperSlide>
              <img src="/img/khonggianquan2.jpg" alt="Không gian 2" />
            </SwiperSlide>
            <SwiperSlide>
              <img src="/img/khonggianquan3.jpg" alt="Không gian 3" />
            </SwiperSlide>
          </Swiper>
        </div>

        {/* --- Box phải: Giới thiệu & thống kê --- */}
        <div className={styles.rightBox}>
          <div className={styles.innerBox}>
            <h2 className={styles.title}>Giới thiệu về CoffeeShop</h2>
            <p className={styles.subtitle}>
              “Nơi hương vị cà phê kết nối con người và cảm xúc.”
            </p>

            <p className={styles.text}>
              <strong>CoffeeShop</strong> mang đến không chỉ là tách cà phê đậm đà,
              mà còn là không gian đầy cảm hứng, nơi mọi người có thể trò chuyện,
              làm việc và tận hưởng cuộc sống. Mỗi ngày, chúng tôi tự hào phục vụ
              hàng ngàn khách hàng với niềm vui và sự tận tâm.
            </p>

            {/* --- Thống kê --- */}
            <div className={styles.statsGrid}>
              <div className={styles.statCard}>
                <i className="fa-solid fa-heart" />
                <h3>12K+</h3>
                <p>Lượt yêu thích</p>
              </div>

              <div className={styles.statCard}>
                <i className="fa-solid fa-mug-hot" />
                <h3>35K+</h3>
                <p>Cốc cà phê bán ra</p>
              </div>

              <div className={styles.statCard}>
                <i className="fa-solid fa-users" />
                <h3>8K+</h3>
                <p>Khách hàng thân thiết</p>
              </div>
            </div>

            <div className={styles.divider}></div>
            <blockquote className={styles.quote}>
              “Hương vị cà phê có thể phai, nhưng cảm xúc sẻ chia thì còn mãi.”
            </blockquote>
          </div>
        </div>
      </div>
    </section>
  );
}
