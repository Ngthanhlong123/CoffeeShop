import styles from "./FeedbackPage.module.css";
import { useEffect, useState, useContext } from "react";
import BtnAction from "../../components/BtnAction/BtnAction";
import { SUPABASE_HEADERS, SUPABASE_URL } from "../../config/supabaseConfig";
import { SearchContext } from "../../context/SearchContext";
import { Dimmer, Loading } from "../../components/Loading/Loading";
import { formatMoney } from "../../utils/formatMoney";
import ConfirmDelete from "../../components/ConfirmDelete/ConfirmDelete";
import GlobalStyles from "../../assets/Global.module.css";


const FeedbackPage = () => {

    const formatDate = (dateStr) => {
        if (!dateStr) return "";
        return new Date(dateStr).toLocaleDateString("vi-VN");
    };

    const [fbs, setFbs] = useState([]);
    const [loading, setLoading] = useState(false);
    const { searchValue } = useContext(SearchContext);
    const [filterDate, setFilterDate] = useState("");

    const loadFbs = () => {
        setLoading(true)
        fetch(`${SUPABASE_URL}/rest/v1/view_chitiet_danhgiamon`, {
            headers: SUPABASE_HEADERS,
        })
            .then(res => {
                return res.json();
            })
            .then(data => {
                setFbs(data);
            })
            .catch(e => {
                console.error("Fetch lỗi: ", e);
            })
            .finally(() => setLoading(false));
    }

    useEffect(() => {
        loadFbs();
    }, [])

    const deleteFb = async (id, closeModal) => {
        setLoading(true);

        try {
            const res = await fetch(
                `${SUPABASE_URL}/rest/v1/danhgia_mon?id_danhgia=eq.${id}`,
                {
                    method: "DELETE",
                    headers: SUPABASE_HEADERS,
                }
            );

            if (!res.ok) throw new Error("Xóa thất bại!");

            closeModal();
            loadFbs();
            alert("Xóa thành công")

        } catch (err) {
            console.error("Lỗi xoá:", err);
            alert("Không thể xoá đánh giá!");
        } finally {
            setLoading(false);
        }
    };

    // --- TẠO DANH SÁCH SAU LỌC ---
    const filteredFbs = fbs.filter((p) => {
        const term = searchValue.toLowerCase().trim();
        const matchSearch =
            !term ||
            p.id_danhgia.toString().includes(term) ||
            p.ten_mon.toLowerCase().includes(term);

        if (!matchSearch) return false;

        if (filterDate) {
            const formatted = p.ngaydanhgia.substring(0, 10);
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
                                <th style={{ textAlign: 'left' }}>Thông tin khách hàng</th>
                                <th style={{ textAlign: 'left' }}>Thông tin món</th>
                                <th>Số sao</th>
                                <th style={{ textAlign: 'left' }}>Nhận xét</th>
                                <th>Ngày đăng</th>
                                <th>Hành động</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredFbs.map((p, index) => (
                                <tr
                                    key={p.id_danhgia}
                                >
                                    <td style={{ width: '5%' }}>
                                        {p.id_danhgia}
                                    </td>

                                    <td style={{ width: '20%' }}>
                                        <div className={styles.userBox}>
                                            <div className={styles.userAvatar}>
                                                <img src={p.anh_khachhang} alt={p.ten_khachhang} />
                                            </div>

                                            <div className={styles.userInfo}>
                                                <div className={styles.userName}>
                                                    <i className="fa-solid fa-user"></i>
                                                    {p.ten_khachhang}
                                                </div>

                                                <div className={styles.userPhone}>
                                                    <i className="fa-solid fa-phone"></i>
                                                    {p.sdt_khachhang}
                                                </div>

                                                <div className={styles.userEmail}>
                                                    <i className="fa-solid fa-envelope"></i>
                                                    {p.email_khachhang}
                                                </div>
                                            </div>
                                        </div>
                                    </td>

                                    <td style={{ width: '15%' }}>
                                        <div className={styles.monBox}>
                                            <div className={styles.monImg}>
                                                <img src={p.anh_mon} alt={p.ten_mon} />
                                            </div>

                                            <div className={styles.monInfo}>
                                                <div className={styles.monId}>
                                                    <i className="fa-solid fa-hashtag"></i> {p.id_mon}
                                                </div>

                                                <div className={styles.monName}>
                                                    <i className="fa-solid fa-mug-hot"></i> {p.ten_mon}
                                                </div>

                                                <div className={styles.monPrice}>
                                                    <i className="fa-solid fa-coins"></i> {formatMoney(p.gia_mon)}
                                                </div>
                                            </div>
                                        </div>
                                    </td>

                                    <td style={{ width: '15%' }}>
                                        <div className={styles.stars}>
                                            {"⭐".repeat(p.so_sao)}
                                        </div>
                                    </td>


                                    <td style={{ width: '25%' }}>
                                        <div className={styles.cmt}>
                                            {p.nhanxet}
                                        </div>
                                    </td>

                                    <td style={{ width: '10%' }}>
                                        {formatDate(p.ngaydanhgia)}
                                    </td>

                                    <td style={{ width: '10%' }}>
                                        <div className={styles.actions}>
                                            <BtnAction
                                                title={<i className="fa-solid fa-trash"></i>}
                                                modalContent={({ onClose }) => (
                                                    <ConfirmDelete
                                                        onClose={onClose}
                                                        onConfirm={() => deleteFb(p.id_danhgia, onClose)}
                                                    />
                                                )}
                                            />
                                        </div>
                                    </td>
                                </tr>
                            ))}

                            {/*DANH SÁCH CÓ DỮ LIỆU NHƯNG LỌC KHÔNG TÌM THẤY */}
                            {!loading && fbs.length > 0 && filteredFbs.length === 0 && (
                                <tr>
                                    <td colSpan={7} style={{ textAlign: "center", padding: 16 }}>
                                        <i className="fa-solid fa-box-open"></i> Không có dữ liệu phù hợp
                                    </td>
                                </tr>
                            )}

                            {!loading && fbs.length === 0 && (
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

export default FeedbackPage;
