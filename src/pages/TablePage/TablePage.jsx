import styles from "./TablePage.module.css";
import GlobalStyles from "../../assets/Global.module.css";
import { SearchContext } from "../../context/SearchContext";
import { useState, useEffect, useContext } from "react";
import { QRCodeCanvas } from "qrcode.react";
import BtnAction from "../../components/BtnAction/BtnAction";
import { Dimmer, Loading } from "../../components/Loading/Loading";
import { SUPABASE_URL, SUPABASE_HEADERS } from "../../config/supabaseConfig";
import AddTable from "../../components/TableManager/AddTable";
import EditTable from "../../components/TableManager/EditTable";
import Select from "react-select";
import ConfirmDelete from "../../components/ConfirmDelete/ConfirmDelete";


const TablePage = () => {
    const [Tables, setTables] = useState([]);
    const [loading, setLoading] = useState(false);
    const { searchValue } = useContext(SearchContext);
    const [filterStatus, setFilterStatus] = useState("");

    const statusOptions = [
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
            value: "Trống",
            label: (
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <i className="fa-solid fa-chair" style={{ color: "#0891b2" }}></i>
                    <span>Trống</span>
                </div>
            ),
        },
        {
            value: "Có khách",
            label: (
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <i className="fa-solid fa-user-group" style={{ color: "#16a34a" }}></i>
                    <span>Có khách</span>
                </div>
            ),
        },
        {
            value: "Đặt trước",
            label: (
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <i className="fa-solid fa-calendar-check" style={{ color: "#f59e0b" }}></i>
                    <span>Đặt trước</span>
                </div>
            ),
        },
        {
            value: "Khóa",
            label: (
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <i className="fa-solid fa-lock" style={{ color: "#dc2626" }}></i>
                    <span>Khóa</span>
                </div>
            ),
        },
    ];

    const loadTables = async () => {
        setLoading(true);
        return fetch(`${SUPABASE_URL}/rest/v1/ban?select=*&order=id_ban.asc`, {
            headers: SUPABASE_HEADERS,
        })
            .then(res => {
                if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
                return res.json();
            })
            .then(data => setTables(data))
            .catch(err => console.error("Fetch error:", err))
            .finally(() => setLoading(false));
    }

    useEffect(() => {
        loadTables();
    }, []);

    const filteredTables = Tables.filter((p) => {
        const term = searchValue.toLowerCase().trim();
        const matchSearch =
            !term ||
            p.soban.toString().includes(term) ||
            p.loaiban.toLowerCase().includes(term);

        if (!matchSearch) return false;

        const matchStatus =
            filterStatus === "" ||
            p.trangthai === filterStatus;

        if (!matchStatus) return false;

        return true;
    });

    const downloadQR = (token, newSize = 512) => {
        const canvas = document.createElement("canvas");
        const qrCanvas = document.querySelector(`#qr-${token}`)
        const context = canvas.getContext("2d");

        if (!canvas) return;

        const image = new Image();
        image.src = qrCanvas.toDataURL("image/png");

        image.onload = () => {
            canvas.width = newSize;
            canvas.height = newSize;

            context.drawImage(image, 0, 0, newSize, newSize);

            const url = canvas.toDataURL("image/png");
            const link = document.createElement("a");
            link.href = url;
            link.download = `qr-${token}.png`;
            link.click();
        };
    };

    const handleDelete = (id, closeModal) => {
        setLoading(true);

        fetch(`${SUPABASE_URL}/rest/v1/ban?id_ban=eq.${id}`, {
            method: "DELETE",
            headers: {
                ...SUPABASE_HEADERS,
                Prefer: "return=minimal"
            },
        })
            .then(async (res) => {
                if (res.status === 409) {
                    // Xung đột FK → có bản ghi liên quan
                    throw new Error("FK_CONFLICT");
                }

                if (!res.ok) {
                    const err = await res.text();
                    throw new Error(err || "DELETE_ERROR");
                }

                return true;
            })
            .then(() => {
                loadTables?.();
                closeModal?.();
                alert("Xóa thành công");
            })
            .catch(err => {
                if (err.message === "FK_CONFLICT") {
                    alert("Không thể xóa bàn vì có dữ liệu liên quan!");
                } else {
                    alert("Lỗi khi xóa bàn: " + err.message);
                }
            })
            .finally(() => setLoading(false));
    };


    return (
        <>
            <Dimmer loading={loading}>
                <div className={styles.wrapper}>

                    <div className={styles.wrapTop}>
                        <BtnAction
                            title={"Thêm bàn mới"}
                            icon={"fa-solid fa-clone"}
                            className={styles.btnAdd}
                            modalContent={({ onClose }) => (
                                <AddTable onClose={onClose} onSave={loadTables} />
                            )}
                        />

                        <div style={{ width: 220 }}>
                            <Select
                                options={statusOptions}
                                value={statusOptions.find((op) => op.value === filterStatus)}
                                onChange={(op) => setFilterStatus(op.value)}
                                placeholder="Chọn trạng thái..."
                                isSearchable={false}
                            />
                        </div>

                    </div>

                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Số bàn</th>
                                <th>Loại bàn</th>
                                <th>Trạng thái</th>
                                <th>Mã QR bàn</th>
                                <th>Hành động</th>
                            </tr>
                        </thead>
                        <tbody>
                            {!loading && filteredTables.map((item, index) => (
                                <tr key={item.id_ban}>
                                    <td>{item.id_ban}</td>
                                    <td>{item.soban}</td>
                                    <td>{item.loaiban}</td>
                                    <td>
                                        <span className={item.trangthai === "Trống" ? styles.active : styles.inactive}>
                                            {item.trangthai}
                                        </span>
                                    </td>
                                    <td>
                                        <div className={styles.wrapQR} onClick={() => downloadQR(item.qr_token)}>
                                            <QRCodeCanvas
                                                id={`qr-${item.qr_token}`} //Gán id để tìm canvas
                                                value={`https://coffeeshop-app-bb920.web.app/ban?token=${item.qr_token}`}  // giá trị chuỗi cần mã hoá QR
                                                size={64}              // kích thước QR code (pixel)
                                                level="H"              // độ chính xác (L, M, Q, H)
                                                marginSize={2}   // thêm khoảng trắng viền ngoài
                                            />
                                        </div>
                                    </td>
                                    <td >
                                        <div className={styles.actions}>
                                            <BtnAction
                                                title={<i className="fa-solid fa-pen"></i>}
                                                modalContent={({ onClose }) => (
                                                    <EditTable id={item.id_ban} onSave={loadTables} onClose={onClose} />
                                                )}
                                            />
                                            <BtnAction
                                                title={<i className="fa-solid fa-trash"></i>}
                                                modalContent={({ onClose }) => (
                                                    <ConfirmDelete
                                                        onCancel={onClose}
                                                        onConfirm={() => handleDelete(item.id_ban, onClose)}
                                                    />
                                                )}
                                            />
                                        </div>
                                    </td>
                                </tr>
                            ))}

                            {!loading && Tables.length === 0 && (
                                <tr>
                                    <td colSpan={6} style={{ textAlign: "center", padding: 16 }}>
                                        Không có dữ liệu
                                    </td>
                                </tr>
                            )}

                            {!loading && Tables.length > 0 && filteredTables.length === 0 && (
                                <tr>
                                    <td colSpan={6} style={{ textAlign: "center", padding: 16 }}>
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
}

export default TablePage;