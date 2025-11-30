import { useEffect, useState } from "react";
import styles from "./HistoryContent.module.css";
import { SUPABASE_URL, SUPABASE_HEADERS } from "../../config/supabaseConfig";
import { formatDateTimeVN } from "../../utils/formatDateTime";

export default function HistoryContent({ onClose, idKhach }) {

    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(false);

    const fetchHistory = () => {
        setLoading(true);

        fetch(
            `${SUPABASE_URL}/rest/v1/donhang?id_khachhang=eq.${idKhach}&trangthai=eq.DA_THANH_TOAN&order=thoigian.desc`,
            { headers: SUPABASE_HEADERS }
        )
            .then(res => res.json())
            .then(data => setHistory(data))
            .catch(err => console.error("Lỗi tải lịch sử mua hàng:", err))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        fetchHistory();
    }, [idKhach]);

    return (
        <div className={styles.modalInner}>
            {/* HEADER */}
            <div className={styles.header}>
                <div className={styles.left}>
                    <h2 className={styles.title}>
                        <i className="fa-solid fa-clock-rotate-left"></i>
                        Lịch sử mua hàng
                    </h2>
                </div>

                <div className={styles.right}>
                    <i className="fa-solid fa-user"></i>
                    <span>ID: {idKhach}</span>
                </div>
            </div>

            {/* SCROLL CONTENT */}
            <div className={styles.wrapper}>
                <div className={styles.scrollArea}>

                    {loading ? (
                        <div className={styles.loading}>Đang tải...</div>
                    ) : history.length === 0 ? (
                        <div className={styles.emptyBox}>
                            <img src="/img/empty.png" className={styles.emptyImg} />
                            <p>Không có đơn hàng nào</p>
                        </div>
                    ) : (
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th>ID Đơn</th>
                                    <th>Ngày mua</th>
                                    <th>Trạng thái</th>
                                    <th>Tổng tiền</th>
                                </tr>
                            </thead>

                            <tbody>
                                {history.map(item => (
                                    <tr key={item.id_donhang}>
                                        <td>#{item.id_donhang}</td>
                                        <td>{formatDateTimeVN(item.thoigian)}</td>
                                        <td>
                                            <span className={styles.statusPaid}>{item.trangthai}</span>
                                        </td>
                                        <td>{item.tongtien?.toLocaleString()} đ</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}

                </div>
            </div>

            {/* FOOTER */}
            <div className={styles.footer}>
                <button className={styles.closeBtn} onClick={onClose}>
                    Đóng
                </button>
            </div>

        </div>
    );
}
