import styles from "./OrderPage.module.css"
import GlobalStyles from "../../assets/Global.module.css";

import { useEffect, useState, useContext } from "react";
import BtnAction from "../../components/BtnAction/BtnAction";
import { Loading, Dimmer } from "../../components/Loading/Loading"
import { formatMoney } from "../../utils/formatMoney";
import { SUPABASE_URL, SUPABASE_HEADERS } from "../../config/supabaseConfig";
import { formatDateTimeVN } from "../../utils/formatDateTime";
import DetailOrder from "./DetailOrder/DetailOrder";
import { SearchContext } from "../../context/SearchContext";
import Select from "react-select";


const OrderPage = () => {
    const [Orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(false);
    const { searchValue } = useContext(SearchContext);
    const [filterDate, setFilterDate] = useState("");
    const [filterCategory, setFilterCategory] = useState("");  // nếu muốn lọc theo trạng thái sau này

    const CategoryOptions = [
        {
            value: "",
            label: (
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <i className="fa-solid fa-list"></i>
                    <span>Tất cả đơn</span>
                </div>
            ),
        },
        {
            value: "TAI_QUAN",
            label: (
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <i className="fa-solid fa-chair" style={{ color: "#0891b2" }}></i>
                    <span>Đơn tại quán</span>
                </div>
            ),
        },
        {
            value: "MANG_VE",
            label: (
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <i className="fa-solid fa-bag-shopping" style={{ color: "#16a34a" }}></i>
                    <span>Đơn mang về</span>
                </div>
            ),
        },
        {
            value: "CHUA_THANH_TOAN",
            label: (
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <i className="fa-solid fa-clock" style={{ color: "#f59e0b" }}></i>
                    <span>Chưa thanh toán</span>
                </div>
            ),
        },
        {
            value: "DA_THANH_TOAN",
            label: (
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <i className="fa-solid fa-circle-check" style={{ color: "#16a34a" }}></i>
                    <span>Đã thanh toán</span>
                </div>
            ),
        },
        {
            value: "HUY_DON",
            label: (
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <i className="fa-solid fa-ban" style={{ color: "#dc2626" }}></i>
                    <span>Đã hủy</span>
                </div>
            ),
        },
        {
            value: "HOAN_THANH",
            label: (
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <i className="fa-solid fa-circle-check" style={{ color: "#16a34a" }}></i>
                    <span>Đã hoàn thành</span>
                </div>
            ),
        },
        {
            value: "DANG_CHUAN_BI",
            label: (
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <i className="fa-solid fa-clock" style={{ color: "#f59e0b" }}></i>
                    <span>Đang chuẩn bị</span>
                </div>
            ),
        }
    ];


    const loadOrders = async () => {
        setLoading(true);

        return fetch(`${SUPABASE_URL}/rest/v1/donhang?select=*&order=id_donhang.asc`, {
            headers: SUPABASE_HEADERS,
        })
            .then((res) => res.json())
            .then((data) => setOrders(data))
            .catch((e) => console.error("Fetch lỗi: ", e))
            .finally(() => setLoading(false));
    };

    useEffect(() => { loadOrders(); }, []);

    const filteredOrders = Orders.filter((p) => {
        // Lọc theo ngày
        if (filterDate) {
            const dayString = p.thoigian.split("T")[0]; // YYYY-MM-DD
            if (dayString !== filterDate) return false;
        }

        // Lọc theo search
        const term = searchValue.toLowerCase().trim();
        const matchSearch =
            !term ||
            p.id_donhang.toString().includes(term) ||
            p.trangthai?.toLowerCase().includes(term) ||
            p.tiendo?.toLowerCase().includes(term) ||
            p.loaidon?.toLowerCase().includes(term);

        const matchStatus =
            filterCategory === "" ||
            p.loaidon === filterCategory ||
            p.tiendo === filterCategory ||
            p.trangthai === filterCategory;

        if (!matchStatus) return false;

        return matchSearch;
    })

    return (
        <>
            <Dimmer show={loading}>
                <div className={styles.wrapper}>
                    <div className={styles.wrapTop}>
                        <div style={{ display: 'flex' }}>
                            <div className={`${GlobalStyles.btnAdd} ${styles.dateGroup}`}>
                                <i className="fa-solid fa-calendar-days"></i>
                                <label>Chọn ngày:</label>
                                <input
                                    type="date"
                                    className={styles.dateFilter}
                                    value={filterDate}
                                    onChange={(e) => setFilterDate(e.target.value)}
                                />
                            </div>

                            <div style={{ width: 20 }}></div>

                            <button
                                className={GlobalStyles.btnAdd}
                                onClick={() => loadOrders()}
                                title="Làm mới"
                            >
                                <i className="fa-solid fa-rotate"></i>
                                Làm mới
                            </button>
                        </div>

                        <div style={{ width: 220 }}>
                            <Select
                                options={CategoryOptions}
                                value={CategoryOptions.find((op) => op.value === filterCategory)}
                                onChange={(op) => setFilterCategory(op.value)}
                                placeholder="Chọn trạng thái..."
                                isSearchable={false}
                            />
                        </div>
                    </div>

                    <div style={{ marginTop: 20 }}></div>

                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th >ID_Đơn_Hàng</th>
                                <th >ID_Khách_Hàng</th>
                                <th >ID_Bàn</th>
                                <th >Thời gian</th>
                                <th >Tiến độ</th>
                                <th >Tổng tiền</th>
                                <th >Hình thức bán</th> 
                                <th >Trạng thái</th>
                                <th >Hành động</th>
                            </tr>
                        </thead>
                        <tbody>
                            {!loading &&
                                filteredOrders.map((p) => (
                                    <tr
                                        key={p.id_donhang}
                                    >
                                        <td>
                                            <div style={{ height: 60, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                {p.id_donhang}
                                            </div>
                                        </td>
                                        <td>{p.id_khachhang ? p.id_khachhang : <i className="fa-solid fa-ellipsis"></i>}</td>
                                        <td>{p.id_ban ? p.id_ban : <i className="fa-solid fa-ellipsis"></i>}</td>
                                        <td>{formatDateTimeVN(p.thoigian)}</td>
                                        <td>
                                            <span
                                                style={{ width: 'auto' }}
                                                className={p.tiendo === "HOAN_THANH" ? styles.active : styles.pending}
                                            >
                                                {p.tiendo === "DANG_CHUAN_BI" ? "Đang chuẩn bị" : p.tiendo === "HOAN_THANH" ? "Đã hoàn thành" : p.tiendo}
                                            </span>
                                        </td>
                                        <td>{formatMoney(p.tongtien)}</td>
                                        <td>{p.loaidon === "MANG_VE" ? "Đơn mang về" : "Đơn tại quán"}</td>
                                        <td>
                                            <span
                                                style={{ width: 'auto' }}
                                                className={p.trangthai === "DA_THANH_TOAN" ? styles.active : p.trangthai === "CHUA_THANH_TOAN" ? styles.pending : styles.inactive}
                                            >
                                                {p.trangthai === "DA_THANH_TOAN" ? "Đã thanh toán" : p.trangthai === "CHUA_THANH_TOAN" ? "Chưa thanh toán" : "Đã hủy"}
                                            </span>
                                        </td>
                                        <td>
                                            <div className={styles.actions}>
                                                <BtnAction
                                                    title={<i className="fa-solid fa-pen"></i>}
                                                    modalContent={({ onClose }) => (
                                                        <DetailOrder data={p} onClose={onClose} onSave={loadOrders} />
                                                    )}
                                                />
                                            </div>
                                        </td>
                                    </tr>
                                ))}

                            {!loading && Orders.length === 0 && (
                                <tr>
                                    <td colSpan={6} style={{ textAlign: "center", padding: 16 }}>
                                        Không có dữ liệu
                                    </td>
                                </tr>
                            )}

                            {!loading && Orders.length > 0 && filteredOrders.length === 0 && (
                                <tr>
                                    <td colSpan={8} style={{ textAlign: "center", padding: 16 }}>
                                        Không tìm thấy kết quả nào <i class="fa-solid fa-magnifying-glass"></i>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </Dimmer>

            <Loading show={loading} />
        </>
    );
};

export default OrderPage;
