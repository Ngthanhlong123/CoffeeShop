import styles from "./CustomerPage.module.css";
import GlobalStyles from "../../assets/Global.module.css";
import { useEffect, useState, useContext } from "react";
import BtnAction from "../../components/BtnAction/BtnAction";
import { SUPABASE_HEADERS, SUPABASE_URL } from "../../config/supabaseConfig";
import { SearchContext } from "../../context/SearchContext";
import { Dimmer, Loading } from "../../components/Loading/Loading";
import CustomerForm from "./CustomerForm";
import { formatDateTimeVN } from "../../utils/formatDateTime";
import Select from "react-select";
import HistoryContent from "../../components/HistoryContent/HistoryContent";

const CustomerPage = () => {
    const [clients, setClients] = useState([]);
    const { searchValue } = useContext(SearchContext);
    const [loading, setLoading] = useState(false);
    const [sortOrder, setSortOrder] = useState("");

    const sortOptions = [
        {
            value: "",
            label: (
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <i style={{ color: '#a67c00' }} className="fa-solid fa-coins"></i>
                    <span>
                        Sắp xếp theo điểm
                    </span>
                </div>
            )
        },
        {
            value: "asc",
            label: (
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <i className="fa-solid fa-arrow-down-short-wide" style={{ color: "#16a34a" }}></i>
                    <span>Điểm thấp → cao</span>
                </div>
            )
        },
        {
            value: "desc",
            label: (
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <i className="fa-solid fa-arrow-up-wide-short" style={{ color: "#dc2626" }}></i>
                    <span>Điểm cao → thấp</span>
                </div>
            )
        },
    ];


    const loadClients = () => {
        setLoading(true)
        fetch(`${SUPABASE_URL}/rest/v1/khachhang`, {
            headers: SUPABASE_HEADERS,
        })
            .then(res => {
                return res.json();
            })
            .then(data => {
                setClients(data);
            })
            .catch(e => {
                console.error("Fetch lỗi: ", e);
            })
            .finally(() => setLoading(false));
    }

    useEffect(() => {
        loadClients();
    }, [])

    // --- TẠO DANH SÁCH SAU LỌC ---
    const filteredCus = clients.filter((p) => {
        const term = searchValue.toLowerCase().trim();

        const matchSearch =
            !term ||
            p.id_khachhang?.toString().includes(term) ||
            p.tenkh?.toLowerCase().includes(term) ||
            p.sdt?.toString().includes(term) ||
            p.email?.toLowerCase().includes(term);

        if (!matchSearch) return false;
        return true;
    });

    return (
        <>
            <Dimmer show={loading}>
                <div className={styles.wrapper}>
                    <div className={styles.wrapTop}>
                        <div></div>
                        <div style={{ width: 250 }}>
                            <Select
                                options={sortOptions}
                                value={sortOptions.find((op) => op.value === sortOrder)}
                                onChange={(op) => setSortOrder(op.value)}
                                placeholder="Chọn cách sắp xếp..."
                            />
                        </div>
                    </div>

                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Ảnh đại diện</th>
                                <th>Hạng thành viên</th>
                                <th>Điểm tích lũy</th>
                                <th>Ngày tạo</th>
                                <th>Hành động</th>
                            </tr>
                        </thead>
                        <tbody>
                            {!loading && filteredCus
                                .sort((a, b) => {
                                    if (sortOrder === "asc") return a.diemtichluy - b.diemtichluy;
                                    if (sortOrder === "desc") return b.diemtichluy - a.diemtichluy;
                                    return 0;
                                })
                                .map((p, index) => (
                                    <tr
                                        key={p.id_khachhang}
                                    >
                                        <td>
                                            <div className={styles.idUser} title={p.id_khachhang}>
                                                {p.id_khachhang}
                                            </div>
                                        </td>
                                        <td>
                                            <div className={styles.wrapInfo}>
                                                <div className={styles.avatarBox}>
                                                    <img
                                                        src={p.AvatarURL || "https://rubeafovywlrgxblfmlr.supabase.co/storage/v1/object/public/avatar/avatar.png"}
                                                        alt={p.tenkh}
                                                    />
                                                </div>

                                                <div className={styles.infoBox}>
                                                    <div className={styles.userLine} style={{ color: '#222', fontSize: '14px', fontWeight: 'bold' }}>
                                                        <i className="fa-solid fa-user" style={{ color: '#222' }}></i>
                                                        {p.tenkh}
                                                    </div>

                                                    <div className={styles.userLine}>
                                                        <i className="fa-solid fa-envelope" style={{ color: '#ff7f50' }}></i>
                                                        <span style={{ textAlign: 'left' }}>{p.email || "(Không có)"}</span>
                                                    </div>

                                                    <div className={styles.userLine}>
                                                        <i className="fa-solid fa-phone" style={{ color: '#28a745' }}></i>
                                                        <span>{p.sdt || "(Không có)"}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </td>

                                        <td>
                                            <div style={{ display: 'flex', justifyContent: 'center' }}>
                                                <div
                                                    className={
                                                        p.hangthanhvien === "Gold"
                                                            ? styles.gold
                                                            : p.hangthanhvien === "Silver"
                                                                ? styles.silver
                                                                : p.hangthanhvien === "VIP"
                                                                    ? styles.vip
                                                                    : styles.noneLevel
                                                    }
                                                >
                                                    {
                                                        p.hangthanhvien === "Silver"
                                                            ? "Bạc"
                                                            : p.hangthanhvien === "Gold"
                                                                ? "Vàng"
                                                                : p.hangthanhvien === "VIP"
                                                                    ? "VIP"
                                                                    : "Thường"
                                                    }
                                                </div>
                                            </div>
                                        </td>

                                        <td>
                                            {`${p.diemtichluy} điểm`}
                                        </td>
                                        <td>
                                            {formatDateTimeVN(p.ngaytao)}
                                        </td>
                                        <td >
                                            <div className={styles.actions}>
                                                <BtnAction
                                                    title={<i className="fa-solid fa-pen"></i>}
                                                    tooltip={"Chỉnh sửa"}
                                                    modalContent={({ onClose }) => (
                                                        <CustomerForm
                                                            mode="edit"
                                                            data={p}
                                                            onClose={onClose}
                                                            onSuccess={loadClients}
                                                        />
                                                    )}
                                                />

                                                <BtnAction
                                                    title={<i className="fa-solid fa-clock-rotate-left"></i>}
                                                    tooltip={"Lịch sử mua hàng"}
                                                    modalContent={({ onClose }) => (
                                                        <HistoryContent onClose={onClose} idKhach={p.id_khachhang} />
                                                    )}
                                                />
                                            </div>
                                        </td>
                                    </tr>
                                ))}

                            {!loading && clients.length === 0 && (
                                <tr>
                                    <td colSpan={6} style={{ textAlign: "center", padding: 16 }}>
                                        Không có dữ liệu
                                    </td>
                                </tr>
                            )}


                            {!loading && clients.length > 0 && filteredCus.length === 0 && (
                                <tr>
                                    <td colSpan={6} style={{ textAlign: "center", padding: 16 }}>
                                        Không tìm thấy dữ liệu !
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

export default CustomerPage;
