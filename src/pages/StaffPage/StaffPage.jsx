import styles from "./StaffPage.module.css";
import GlobalStyles from "../../assets/Global.module.css";
import { useEffect, useState, useContext } from "react";
import BtnAction from "../../components/BtnAction/BtnAction";
import { SUPABASE_HEADERS, SUPABASE_URL, supabase } from "../../config/supabaseConfig";
import { SearchContext } from "../../context/SearchContext";
import { NavLink } from "react-router-dom";
import { Dimmer, Loading } from "../../components/Loading/Loading";
import StaffForm from "./StaffForm";
import Select from "react-select";

const StaffPage = () => {
    const [users, setUsers] = useState([]);
    const { searchValue } = useContext(SearchContext);
    const [loading, setLoading] = useState(false);
    const [filterStaff, setFilterStaff] = useState("");

    const staffOptions = [
        {
            value: "",
            label: (
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <i className="fa-solid fa-list"></i>
                    <span>Tất cả</span>
                </div>
            ),
        },
        {
            value: "Nhân viên phục vụ",
            label: (
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <i className="fa-solid fa-bell-concierge" style={{ color: "#0891b2" }}></i>
                    <span>Nhân viên phục vụ</span>
                </div>
            ),
        },
        {
            value: "Nhân viên pha chế",
            label: (
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <i className="fa-solid fa-blender" style={{ color: "#16a34a" }}></i>
                    <span>Nhân viên pha chế</span>
                </div>
            ),
        },
    ];

    const loadStaff = () => {
        setLoading(true)
        fetch(`${SUPABASE_URL}/rest/v1/nhanvien`, {
            headers: SUPABASE_HEADERS,
        })
            .then(res => {
                return res.json();
            })
            .then(data => {
                setUsers(data);
            })
            .catch(e => {
                console.error("Fetch lỗi: ", e);
            })
            .finally(() => setLoading(false));
    }

    useEffect(() => {
        loadStaff();
    }, [])

    const filteredStaff = users.filter((p) => {
        const term = searchValue.toLowerCase().trim();

        // Tìm kiếm
        const matchSearch =
            !term ||
            p.id_nhanvien?.toLowerCase().includes(term) ||
            p.hoten?.toLowerCase().includes(term) ||
            p.sdt?.toLowerCase().includes(term) ||
            p.email?.toLowerCase().includes(term);

        if (!matchSearch) return false;

        // Lọc theo role
        const matchFilter =
            !filterStaff || p.vitrilam === filterStaff;

        if (!matchFilter) return false;

        return matchFilter;
    });

    // =============== Gửi email reset mật khẩu ===============
    const handleSendResetPassword = async (email) => {
        if (!email) return alert("Email trống!");

        const { error } = await supabase.auth.resetPasswordForEmail(email, {
            redirectTo: `${window.location.origin}/reset-password`,
        });

        if (error) return alert("Lỗi: " + error.message);
        alert("Đã gửi email đổi mật khẩu đến " + email);
    };

    return (
        <>
            <Dimmer show={loading}>
                <div className={styles.wrapper}>

                    <div className={styles.wrapTop}>
                        <div style={{ display: 'flex' }}>
                            <BtnAction
                                title={'Thêm nhân viên'}
                                icon={"fa-solid fa-clone"}
                                className={GlobalStyles.btnAdd}
                                modalContent={({ onClose }) => (
                                    <StaffForm
                                        mode="create"
                                        onClose={onClose}
                                        onSuccess={loadStaff}
                                    />
                                )}
                            />

                            <div style={{ width: 16 }}></div>

                            <NavLink
                                to={"/admin/calam"}
                                className={GlobalStyles.btnAdd}
                            >
                                <i class="fa-solid fa-calendar-days"></i>
                                Quản lý phân công
                            </NavLink>
                        </div>

                        <div style={{ width: 220 }}>
                            <Select
                                options={staffOptions}
                                value={staffOptions.find((op) => op.value === filterStaff)}
                                onChange={(op) => setFilterStaff(op.value)}
                                placeholder="Tất cả..."
                                isSearchable={false}
                            />
                        </div>
                    </div>

                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Ảnh</th>
                                <th>Thông tin liên lạc</th>
                                <th>Loại / Trạng thái</th>
                                <th>Vị trí công việc</th>
                                <th>Ngày tạo</th>
                                <th>Hành động</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredStaff.map((p, index) => (
                                <tr
                                    key={p.id_nhanvien}
                                >
                                    <td>
                                        <div className={styles.idUser} title={p.id_nhanvien}>
                                            {p.id_nhanvien}
                                        </div>
                                    </td>
                                    <td>
                                        <div className={styles.imgStaff}>
                                            <img src={p.anhdaidien ? p.anhdaidien : "https://rubeafovywlrgxblfmlr.supabase.co/storage/v1/object/public/avatar/avatar.png"} alt={p.hoten} />
                                        </div>
                                    </td>
                                    <td>
                                        <div className={styles.userCell}>
                                            <div className={styles.userName}>{p.hoten}</div>

                                            <div className={styles.userSub}>
                                                <div className={styles.userLine}>
                                                    <i className="fa-solid fa-envelope"></i>
                                                    <span>{p.email}</span>
                                                </div>

                                                <div className={styles.userLine}>
                                                    <i className="fa-solid fa-phone"></i>
                                                    <span>{p.sdt}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <span className={p.trangthai === "Da_nghi_viec" ? styles.inactive : p.trangthai === "Da_kich_hoat" ? styles.active : styles.pending}>
                                            {p.role} - {p.trangthai === "Da_kich_hoat" ? "Đã kích hoạt" : p.trangthai === "Chua_kich_hoat" ? "Chưa kích hoạt" : "Đã nghỉ việc"}
                                        </span>
                                    </td>
                                    <td>
                                        {p.vitrilam}
                                    </td>
                                    <td>
                                        {new Date(p.ngay_tao)
                                            .toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour12: false })
                                            .replace(",", "")}
                                    </td>
                                    <td >
                                        <div className={styles.actions}>
                                            <BtnAction
                                                title={<i className="fa-solid fa-pen"></i>}
                                                modalContent={({ onClose }) => (
                                                    <StaffForm
                                                        mode="edit"
                                                        data={p}
                                                        onClose={onClose}
                                                        onSuccess={loadStaff}
                                                    />
                                                )}
                                            />

                                            <button onClick={() => handleSendResetPassword(p.email)} type="button" className={styles.resetPassBtn}>
                                                <i className="fa-solid fa-rotate-right"></i>
                                                Pass
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}

                            {!loading && users.length === 0 && (
                                <tr>
                                    <td colSpan={6} style={{ textAlign: "center", padding: 16 }}>
                                        Không có dữ liệu
                                    </td>
                                </tr>
                            )}

                            {!loading && users.length > 0 && filteredStaff.length === 0 && (
                                <tr>
                                    <td colSpan={7} style={{ textAlign: "center", padding: 16 }}>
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

export default StaffPage;
