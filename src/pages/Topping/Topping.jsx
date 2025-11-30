import React, { useEffect, useState, useContext } from "react";
import { SearchContext } from "../../context/SearchContext";
import styles from './Topping.module.css';
import GlobalStyles from "../../assets/Global.module.css";
import BtnAction from "../../components/BtnAction/BtnAction";
import { Loading, Dimmer } from "../../components/Loading/Loading"
import { formatMoney } from "../../utils/formatMoney";
import { SUPABASE_URL, SUPABASE_HEADERS } from "../../config/supabaseConfig";
import AddTopping from "../../components/ToppingManager/AddTopping";
import EditTopping from "../../components/ToppingManager/EditTopping";
import { NavLink } from "react-router-dom";
import Select from "react-select";
import ConfirmDelete from "../../components/ConfirmDelete/ConfirmDelete";

const Topping = () => {
    const [Toppings, setToppings] = useState([]);
    const [loading, setLoading] = useState(false);
    const [filterStatus, setFilterStatus] = useState("");
    const { searchValue } = useContext(SearchContext);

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
            value: "TRUE",
            label: (
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <i
                        className="fa-solid fa-circle-check"
                        style={{ color: "#16a34a" }}
                    ></i>
                    <span>Đang bán</span>
                </div>
            ),
        },
        {
            value: "FALSE",
            label: (
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <i
                        className="fa-solid fa-circle-xmark"
                        style={{ color: "#dc2626" }}
                    ></i>
                    <span>Ngưng bán</span>
                </div>
            ),
        }
    ];

    const loadToppings = async () => {
        setLoading(true);
        return fetch(`${SUPABASE_URL}/rest/v1/topping?select=*&order=id_topping.asc`, {
            headers: SUPABASE_HEADERS,
        })
            .then((res) => res.json())
            .then((data) => setToppings(data))
            .catch((e) => console.error("Fetch lỗi: ", e))
            .finally(() => setLoading(false));
    };

    useEffect(() => { loadToppings(); }, []);

    const filteredToppings = Toppings.filter((p) => {
        const term = searchValue.toLowerCase().trim();
        const matchSearch =
            !term ||
            p.tentopping.toLowerCase().includes(term) ||
            p.id_topping.toString().includes(term);

        if (!matchSearch) return false;

        const matchStatus =
            !filterStatus ||
            (filterStatus === "TRUE" && p.trangthai === true) ||
            (filterStatus === "FALSE" && p.trangthai === false);

        if (!matchStatus) return false;

        return true;
    })

    const handleDelete = (id, closeModal) => {
        fetch(`${SUPABASE_URL}/rest/v1/topping?id_topping=eq.${id}`, {
            method: "DELETE",
            headers: SUPABASE_HEADERS,
        })
        .then(async (res) => {
            if(!res.ok) {
                const err = await res.text();
                console.log("Lỗi xóa topping: ", err);
                alert("Không thể xóa vì có dữ liệu liên quan.");
                throw new Error("Xoá topping thất bại: ", err);
            };
            loadToppings?.();
            closeModal?.();
            alert("Xoá topping thành công");
        })
    }

    return (
        <>
            <Dimmer show={loading}>
                <div className={styles.wrapper}>
                    <div className={styles.wrapTop}>
                        <div style={{display: 'flex'}}>
                            <NavLink
                                to={"/admin/mon"}
                                className={GlobalStyles.btnAdd}
                            >
                                <i class="fa-solid fa-arrow-left"></i>
                                Quay lại
                            </NavLink>

                            <div style={{ width: 16 }}></div>

                            <BtnAction
                                title={"Thêm Topping"}
                                icon={"fa-solid fa-clone"}
                                className={GlobalStyles.btnAdd}
                                modalContent={({ onClose }) => (
                                    <AddTopping onSave={loadToppings} onClose={onClose} />
                                )}
                            />
                        </div>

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
                                <th>Tên topping</th>
                                <th>Giá</th>
                                <th>Trạng thái</th>
                                <th>Hành động</th>
                            </tr>
                        </thead>
                        <tbody>
                            {!loading && filteredToppings.map((p) => (
                                <tr key={p.id_topping}>

                                    <td>{p.id_topping}</td>

                                    <td>{p.tentopping}</td>
                                    <td>{formatMoney(p.giatang)}</td>
                                    <td>
                                        <span className={p.trangthai ? styles.active : styles.inactive}>
                                            {p.trangthai ? "Đang bán" : "Ngưng bán"}
                                        </span>
                                    </td>
                                    <td>
                                        <div className={styles.actions}>
                                            <BtnAction
                                                title={<i className="fa-solid fa-pen"></i>}
                                                modalContent={({ onClose }) => (
                                                    <EditTopping id={p.id_topping} onClose={onClose} onSave={loadToppings} />
                                                )}
                                            />
                                            <BtnAction
                                                title={<i className="fa-solid fa-trash"></i>}
                                                modalContent={({ onClose }) => (
                                                    <ConfirmDelete
                                                        onCancel={onClose}
                                                        onConfirm={() => handleDelete(p.id_topping, onClose)}
                                                    />
                                                )}
                                            />
                                        </div>
                                    </td>
                                </tr>
                            ))}

                            {/*Khi searchfilter không có kq nào*/}
                            {!loading &&
                                Toppings.length > 0 &&
                                Toppings.filter((p) => {
                                    if (!searchValue) return true;
                                    const term = searchValue.toLowerCase().trim();
                                    return (
                                        p.tentopping.toLowerCase().includes(term) ||
                                        p.id_topping.toString().includes(term)
                                    );
                                }).length === 0 && (
                                    <tr>
                                        <td colSpan={6} className={GlobalStyles.emptyRow}>
                                            <div style={{ height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                <i className="fa-solid fa-box-open"></i>
                                                Không có dữ liệu
                                            </div>
                                        </td>
                                    </tr>
                                )}

                            {/* Bảng dưới DB ko có dữ liệu */}
                            {!loading && Toppings.length === 0 && (
                                <tr>
                                    <td colSpan={6} className={GlobalStyles.emptyRow}>
                                        <i className="fa-solid fa-box-open"></i>
                                        Không có dữ liệu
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

export default Topping;
