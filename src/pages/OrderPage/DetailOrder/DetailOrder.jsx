import { useState, useEffect } from "react";
import styles from "./DetailOrder.module.css";
import { SUPABASE_URL, SUPABASE_HEADERS } from "../../../config/supabaseConfig";
import { formatDateTimeVN } from "../../../utils/formatDateTime";
import { formatMoney } from "../../../utils/formatMoney";
import { Loading, Dimmer } from "../../../components/Loading/Loading";
import Select from "react-select";

const DetailOrder = ({ data, onSave, onClose }) => {

    const statusOptions = [
        {
            value: "DA_THANH_TOAN",
            label: (
                <div className={styles.optionRow}>
                    <i className={`fa-solid fa-circle-check ${styles.paidIcon}`}></i>
                    <span>Đã thanh toán</span>
                </div>
            )
        },
        {
            value: "CHUA_THANH_TOAN",
            label: (
                <div className={styles.optionRow}>
                    <i className={`fa-solid fa-clock ${styles.pendingIcon}`}></i>
                    <span>Chưa thanh toán</span>
                </div>
            )
        },
        {
            value: "HUY_DON",
            label: (
                <div className={styles.optionRow}>
                    <i className={`fa-solid fa-ban ${styles.cancelIcon}`}></i>
                    <span>Đã hủy</span>
                </div>
            )
        }
    ];

    const progressOptions = [
        {
            value: "HOAN_THANH",  
            label: (
                <div className={styles.optionRow}>
                    <i className={`fa-solid fa-circle-check ${styles.paidIcon}`}></i>
                    <span>Hoàn thành</span>
                </div>
            )
        },
        {
            value: "DANG_CHUAN_BI", 
            label: (
                <div className={styles.optionRow}>
                    <i className={`fa-solid fa-clock ${styles.pendingIcon}`}></i>
                    <span>Đang chuẩn bị</span>
                </div>
            )
        }
    ];


    const [khachhang, setKhachHang] = useState({});
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [trangThaiMoi, setTrangThaiMoi] = useState(data.trangthaithanhtoan);
    const [tiendo, setTiendo] = useState(data.tiendo);

    useEffect(() => {
        setLoading(true);
        Promise.all([
            fetch(`${SUPABASE_URL}/rest/v1/khachhang?select=*&id_khachhang=eq.${data.id_khachhang}`, {
                headers: { ...SUPABASE_HEADERS, Accept: "application/vnd.pgrst.object+json" },
            }).then((res) => res.json()),
            fetch(`${SUPABASE_URL}/rest/v1/view_chitiet_donhang?id_donhang=eq.${data.id_donhang}`, {
                headers: SUPABASE_HEADERS,
            }).then((res) => res.json()),
        ])
            .then(([khach, list]) => {
                setKhachHang(khach);
                setOrders(list);
            })
            .catch((e) => console.error("Lỗi load dữ liệu:", e))
            .finally(() => setLoading(false));
    }, [data.id_khachhang, data.id_donhang]);

    const handleLuuTrangThai = () => {
        if (trangThaiMoi === data.trangthai && tiendo === data.tiendo) {
            alert("chưa có thay đổi!");
            return;
        }

        if (!confirm("Bạn có chắc muốn cập nhật đơn hàng này không?")) return;

        fetch(`${SUPABASE_URL}/rest/v1/donhang?id_donhang=eq.${data.id_donhang}`, {
            method: "PATCH",
            headers: { ...SUPABASE_HEADERS, "Content-Type": "application/json" },
            body: JSON.stringify
                ({
                    trangthai: trangThaiMoi,
                    tiendo: tiendo
                }),
        })
            .then((res) => {
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                alert("Cập nhật đơn hàng thành công!");
                onSave?.();
                onClose?.();
            })
            .catch((err) => {
                console.error("Lỗi cập nhật đơn hàng:", err);
                alert("Lỗi không thể cập nhật đơn hàng!");
            });
    };

    return (
        <div className={styles.container}>
            {/* Bọc toàn nội dung bằng Dimmer */}
            <h2 className={styles.title}>
                CHI TIẾT ĐƠN HÀNG
                <i className={`fa-solid fa-cart-shopping ${styles.icon}`}></i>
            </h2>

            <div className={styles.content}>
                {/* ───────── Cột trái: Thông tin đơn hàng ───────── */}
                <div className={styles.leftColumn}>
                    <div className={`${styles.card} ${styles.leftCard}`}>
                        <div className={styles.customerHeader}>
                            <img
                                src={khachhang.AvatarURL || "https://rubeafovywlrgxblfmlr.supabase.co/storage/v1/object/public/avatar/avatar.png"}
                                alt="Avatar khách hàng"
                                className={styles.avatar}
                            />
                            <div className={styles.infoCus}>
                                <h3 className={styles.customerName}>{khachhang.tenkh}</h3>
                                <p className={styles.customerID}>
                                    <i className="fa-solid fa-tag"></i> {data?.id_khachhang ? `#KH_${data.id_khachhang}` : "Khách mang về"}

                                </p>
                                <p className={styles.phone}>
                                    <i className="fa-solid fa-phone"></i> {khachhang.sdt || "**********"}
                                </p>
                                <p className={styles.email}>
                                    <i className="fa-solid fa-envelope"></i> {khachhang.email || ".......@gmail.com"}
                                </p>

                                {khachhang?.hangthanhvien && (
                                    <div
                                        className={`${styles.rank} ${khachhang.hangthanhvien === "VIP"
                                            ? styles.vip
                                            : khachhang.hangthanhvien === "Gold"
                                                ? styles.gold
                                                : khachhang.hangthanhvien === "Silver"
                                                    ? styles.silver
                                                    : styles.noneLevel // Thuong
                                            }`}
                                    >
                                        Hạng:{" "}
                                        {khachhang.hangthanhvien === "VIP"
                                            ? "VIP"
                                            : khachhang.hangthanhvien === "Gold"
                                                ? "Vàng"
                                                : khachhang.hangthanhvien === "Silver"
                                                    ? "Bạc"
                                                    : "Thường"}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className={styles.divider}></div>

                        <div className={styles.infoGroup}>
                            <div className={styles.infoRow}>
                                <span className={styles.label}>Mã đơn hàng:</span>
                                <span className={styles.value}>#ĐH_{data.id_donhang}</span>
                            </div>
                            <div className={styles.infoRow}>
                                <span className={styles.label}>Bàn:</span>
                                <span className={styles.valueHighlight}>{data?.id_ban ? `#ID_${data.id_ban}` : "Bán mang về"}</span>
                            </div>
                            <div className={styles.infoRow}>
                                <span className={styles.label}>Ngày tạo:</span>
                                <span className={styles.value}>{formatDateTimeVN(data.thoigian)}</span>
                            </div>

                            <div className={styles.infoRow}>
                                <span className={styles.label}>Tiến độ đơn hàng:</span>

                                <div style={{ width: 240 }}>
                                    <Select
                                        className={styles.mySelect}
                                        classNamePrefix="mySelect"
                                        options={progressOptions}
                                        defaultValue={progressOptions.find(o => o.value === data.tiendo)}
                                        onChange={(opt) => {
                                            if (!opt?.value) return;
                                            setTiendo(opt.value);
                                        }}
                                    />
                                </div>
                            </div>

                            <div className={styles.infoRow}>
                                <span className={styles.label}>Trạng thái thanh toán:</span>

                                <div style={{ width: 240 }}>
                                    <Select
                                        className={styles.mySelect}
                                        classNamePrefix="mySelect"
                                        options={statusOptions}
                                        defaultValue={statusOptions.find(o => o.value === data.trangthai)}
                                        onChange={(opt) => {
                                            if (!opt?.value) return;
                                            setTrangThaiMoi(opt.value);
                                        }}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ───────── Cột phải: Chi tiết món ───────── */}
                <div className={styles.rightColumn}>
                    <div className={`${styles.card} ${styles.rightCard}`}>
                        <h3 className={styles.sectionTitle}>
                            <i className="fa-solid fa-list-check"></i> Danh sách món
                        </h3>

                        <div className={styles.tableScroll}>
                            <table className={styles.table}>
                                <thead>
                                    <tr>
                                        <th>Ảnh</th>
                                        <th>Tên món</th>
                                        <th>Size</th>
                                        <th>Topping</th>
                                        <th>Số lượng</th>
                                        <th>Ghi chú</th>
                                        <th>Đơn giá</th>
                                        <th>Thành tiền</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {orders.map((item) => (
                                        <tr key={item.id_chitiet}>
                                            <td>
                                                <div className={styles.wrapImgProduct}>
                                                    <img src={item.HinhAnh} alt={item.tenmon} />
                                                </div>
                                            </td>
                                            <td>{item.tenmon}</td>
                                            <td>{item.tuychon_json.size}</td>
                                            <td>
                                                <div className={styles.wrapTopping}>
                                                    {
                                                        (() => {
                                                            const tp = item.tuychon_json;
                                                            const list = tp?.toppings || tp?.topping;

                                                            return Array.isArray(list) && list.length > 0
                                                                ? list.join(", ")
                                                                : <i className="fa-regular fa-rectangle-xmark"></i>;
                                                        })()
                                                    }
                                                </div>
                                            </td>
                                            <td>{item.soluong}</td>
                                            <td>{item.tuychon_json.note ? item.tuychon_json.note : <i className="fa-regular fa-rectangle-xmark"></i>}</td>
                                            <td>{formatMoney(item.gia)}</td>
                                            <td>{formatMoney(item.thanhtien)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className={styles.totalRow}>
                            <span>Tổng cộng:</span>
                            <strong>{formatMoney(orders.reduce((sum, item) => sum + (item.thanhtien || 0), 0))}</strong>
                        </div>
                    </div>

                    <div className={styles.actions}>
                        <button className={styles.btnSecondary} onClick={onClose}>
                            <i className="fa-solid fa-arrow-left"></i> Quay lại
                        </button>
                        <button onClick={handleLuuTrangThai} className={styles.btnPrimary}>
                            Lưu
                        </button>
                    </div>
                </div>
            </div>

            {/* Hiển thị Loading nhỏ bên trong khi đang load */}
            <Loading show={loading} />
        </div>
    );
};

export default DetailOrder;
