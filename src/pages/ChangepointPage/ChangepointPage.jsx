import styles from "./ChangepointPage.module.css";

import { useEffect, useState, useContext } from "react";
import { SearchContext } from "../../context/SearchContext";
import GlobalStyles from "../../assets/Global.module.css";
import BtnAction from "../../components/BtnAction/BtnAction";
import { Loading, Dimmer } from "../../components/Loading/Loading"
import { SUPABASE_URL, SUPABASE_HEADERS } from "../../config/supabaseConfig";
import { formatDateTimeVN } from "../../utils/formatDateTime";
import { NavLink } from "react-router-dom";


const ChangePointPage = () => {
    const [lists, setLists] = useState([]);
    const [loading, setLoading] = useState(false);
    const { searchValue } = useContext(SearchContext);
    const [filterDate, setFilterDate] = useState("");


    const loadLists = async () => {
        setLoading(true);
        return fetch(`${SUPABASE_URL}/rest/v1/view_lichsudiem_khachhang`, {
            headers: SUPABASE_HEADERS,
        })
            .then((res) => res.json())
            .then((data) => setLists(data))
            .catch((e) => console.error("Fetch lỗi: ", e))
            .finally(() => setLoading(false));
    };

    useEffect(() => { loadLists(); }, []);

    // --- TẠO DANH SÁCH SAU LỌC ---
    const filteredLists = lists.filter((p) => {
        const term = searchValue.toLowerCase().trim();
        const matchSearch =
            !term ||
            p.id_danhgia.toString().includes(term) ||
            p.tenkh.toLowerCase().includes(term) ||
            p.email.toLowerCase().includes(term) ||
            p.sdt.toLowerCase().includes(term);

        if (!matchSearch) return false;

        if (filterDate) {
            const formatted = p.ngaytao.substring(0, 10);
            if (formatted !== filterDate) return false;
        }

        return true;
    });

    return (
        <>
            <Dimmer show={loading}>
                <div className={styles.wrapper}>
                    <div className={styles.wrapTop}>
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

                        <div style={{ width: 16 }}></div>

                        <button
                            className={GlobalStyles.btnAdd}
                            onClick={() => {
                                setFilterDate("");
                            }}
                            title="Làm mới"
                        >
                            <i className="fa-solid fa-rotate"></i>
                            Làm mới
                        </button>
                    </div>

                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>ID_Khách_Hàng</th>
                                <th>Thay đổi điểm</th>
                                <th>Nội dung thay đổi</th>
                                <th>Thời gian</th>
                            </tr>
                        </thead>
                        <tbody>
                            {!loading && filteredLists.map((p) => (
                                <tr key={p.id_lsd}>

                                    <td style={{ width: '15%' }}>{p.id_lsd}</td>

                                    <td style={{ width: '15%' }}>
                                        <div className={styles.customerCell}>
                                            <div className={styles.avatarBox}>
                                                <img
                                                    src={p.AvatarURL || "/img/default-avatar.png"}
                                                    alt={p.tenkh}
                                                />
                                            </div>

                                            <div className={styles.infoBox}>
                                                {/* Tên KH */}
                                                <div className={styles.infoRow}>
                                                    <i className="fa-solid fa-user" style={{ color: "#222" }}></i>
                                                    <span style={{ fontWeight: 'bold', fontSize: 15 }}>{p.tenkh}</span>
                                                </div>

                                                {/* Email */}
                                                <div className={styles.infoRow}>
                                                    <i className="fa-solid fa-envelope" style={{ color: "#ff7f50" }}></i>
                                                    <span>{p.email || "(Không có)"}</span>
                                                </div>

                                                {/* Số điện thoại */}
                                                <div className={styles.infoRow}>
                                                    <i className="fa-solid fa-phone" style={{ color: "#28a745" }}></i>
                                                    <span>{p.sdt || "(Không có)"}</span>
                                                </div>

                                                {/* Hạng thành viên */}
                                                {p?.hangthanhvien && (
                                                    <div className={styles.infoRow}>
                                                        <i className="fa-solid fa-ranking-star" style={{ color: "#f59e0b" }}></i>

                                                        <span
                                                            className={
                                                                p.hangthanhvien === "VIP"
                                                                    ? styles.vip
                                                                    : p.hangthanhvien === "Gold"
                                                                        ? styles.gold
                                                                        : p.hangthanhvien === "Silver"
                                                                            ? styles.silver
                                                                            : styles.normal // Thuong
                                                            }
                                                        >
                                                            {p.hangthanhvien === "VIP"
                                                                ? "VIP"
                                                                : p.hangthanhvien === "Gold"
                                                                    ? "Vàng"
                                                                    : p.hangthanhvien === "Silver"
                                                                        ? "Bạc"
                                                                        : "Thường"}
                                                        </span>
                                                    </div>
                                                )}

                                                {/* Điểm */}
                                                <div className={styles.infoRow}>
                                                    <i className="fa-solid fa-coins" style={{ color: "#a67c00" }}></i>
                                                    <span>{p.diemtichluy ?? 0} điểm</span>
                                                </div>
                                            </div>

                                        </div>
                                    </td>

                                    <td style={{ width: '20%' }}>
                                        <div
                                            style={{
                                                color: p.thaydoidiem >= 0 ? "#16a34a" : "#ef4444",
                                                fontWeight: 600
                                            }}
                                        >
                                            {p.thaydoidiem >= 0 ? `+${p.thaydoidiem} điểm` : `${p.thaydoidiem} điểm`}
                                        </div>
                                    </td>
                                    <td style={{ width: '30%' }}>{p.lido}</td>
                                    <td style={{ width: '20%' }}>{formatDateTimeVN(p.ngaytao)}</td>
                                </tr>
                            ))}

                            {/*DANH SÁCH CÓ DỮ LIỆU NHƯNG LỌC KHÔNG TÌM THẤY */}
                            {!loading && lists.length > 0 && filteredLists.length === 0 && (
                                <tr>
                                    <td colSpan={7} style={{ textAlign: "center", padding: 16 }}>
                                        <i className="fa-solid fa-box-open"></i> Không có dữ liệu phù hợp
                                    </td>
                                </tr>
                            )}

                            {!loading && lists.length === 0 && (
                                <tr>
                                    <td colSpan={7} style={{ textAlign: "center", padding: 16 }}>
                                        <i className="fa-solid fa-box-open"></i> Không có dữ liệu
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

export default ChangePointPage;
