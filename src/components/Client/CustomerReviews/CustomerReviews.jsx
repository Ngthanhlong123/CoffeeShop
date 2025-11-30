import React from "react";
import styles from "./CustomerReviews.module.css";

export default function CustomerReviews() {
  const reviews = [
    {
      name: "James Smith",
      role: "Entrepreneur",
      stars: 5,
      text: "Không gian tuyệt vời và cà phê thơm đậm vị. Nhân viên thân thiện và chuyên nghiệp.",
    },
    {
      name: "Emma Johnson",
      role: "Marketing Specialist",
      stars: 4,
      text: "Cà phê ngon, phục vụ nhanh. Không gian yên tĩnh rất phù hợp để làm việc.",
    },
    {
      name: "William Brown",
      role: "Designer",
      stars: 5,
      text: "Không gian hiện đại, ánh sáng đẹp và âm nhạc nhẹ nhàng. Rất ưng ý!",
    },
    {
      name: "Liam Nguyen",
      role: "Developer",
      stars: 5,
      text: "Mình thường đến làm việc buổi sáng, đồ uống ngon và wifi mạnh!",
    },
    {
      name: "Olivia Tran",
      role: "Content Creator",
      stars: 4,
      text: "Không gian chill cực kỳ, nhân viên thân thiện và đồ uống bắt mắt.",
    },
    {
      name: "Noah Pham",
      role: "Photographer",
      stars: 5,
      text: "Một trong những quán cà phê có góc chụp ảnh đẹp nhất mình từng đến.",
    },
  ];

  return (
    <section className={styles.section}>
      <div>
        <h2 className={styles.title}>Đánh giá & Phản hồi từ khách hàng</h2>
        <p className={styles.subtitle}>
          Cảm ơn bạn đã đồng hành cùng <b>CoffeeShop</b>. Dưới đây là chia sẻ từ những khách hàng thân thiết của chúng tôi.
        </p>

        <div className={styles.grid}>
          {reviews.map((r, i) => (
            <div className={styles.card} key={i}>
              <div className={styles.header}>
                <img src="/img/profile.png" alt={r.name} />
                <div>
                  <h4 className={styles.name}>{r.name}</h4>
                  <p className={styles.role}>{r.role}</p>
                </div>
              </div>

              <div className={styles.stars}>
                {[...Array(5)].map((_, j) => (
                  <i
                    key={j}
                    className={`fa-star ${j < r.stars ? "fa-solid" : "fa-regular"
                      }`}
                  />
                ))}
              </div>

              <p className={styles.text}>{r.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
