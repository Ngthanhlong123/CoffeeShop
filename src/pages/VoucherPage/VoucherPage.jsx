import styles from "./VoucherPage.module.css";
import GlobalStyles from "../../assets/Global.module.css";
import { useEffect, useState, useContext } from "react";
import BtnAction from "../../components/BtnAction/BtnAction";
import { SUPABASE_HEADERS, SUPABASE_URL } from "../../config/supabaseConfig";
import { SearchContext } from "../../context/SearchContext";
import { NavLink } from "react-router-dom";
import { Dimmer, Loading } from "../../components/Loading/Loading";
import VoucherForm from "./VoucherForm";
import ConfirmDelete from "../../components/ConfirmDelete/ConfirmDelete";

const VoucherPage = () => {

    const formatDate = (dateStr) => {
        if (!dateStr) return "";
        return new Date(dateStr).toLocaleDateString("vi-VN");
    };

    const [vouchers, setVouchers] = useState([]);
    const { searchValue } = useContext(SearchContext);
    const [loading, setLoading] = useState(false);

    const loadVouchers = () => {
        setLoading(true)
        fetch(`${SUPABASE_URL}/rest/v1/voucher`, {
            headers: SUPABASE_HEADERS,
        })
            .then(res => {
                return res.json();
            })
            .then(data => {
                setVouchers(data);
            })
            .catch(e => {
                console.error("Fetch lỗi: ", e);
            })
            .finally(() => setLoading(false));
    }

    useEffect(() => {
        loadVouchers();
    }, [])

    const filteredVouchers = vouchers.filter((p) => {
        const term = searchValue.toLowerCase().trim();
        const matchSearch =
            !term ||
            p.id_voucher.toString().includes(term) ||
            p.ten_voucher.toLowerCase().includes(term);
        return matchSearch;
    })

    const deleteVoucher = (id, closeModal) => {
        setLoading(true)
        fetch(`${SUPABASE_URL}/rest/v1/voucher?id_voucher=eq.${id}`, {
            method: "DELETE",
            headers: SUPABASE_HEADERS,
        })
            .then(async (res) => {
                if (!res.ok) {
                    const err = await res.text();
                    throw new Error("Xóa thất bại: ", err);
                }
                return true;

            })
            .then(() => {
                loadVouchers();
                closeModal?.();
                alert("Xóa thành công");
            })
            .catch((err) => {
                console.error("Lỗi:", err);
                alert("Không thể xóa voucher!");
            })
            .finally(() => {
                setLoading(false);
            });
    }

    return (
        <>
            <Dimmer show={loading}>
                <div className={styles.wrapper}>

                    <div className={styles.wrapTop}>
                        <BtnAction
                            title={'Thêm voucher'}
                            icon={"fa-solid fa-clone"}
                            className={GlobalStyles.btnAdd}
                            modalContent={({ onClose }) => (
                                <VoucherForm
                                    mode="create"
                                    onClose={onClose}
                                    onSuccess={loadVouchers}
                                />
                            )}
                        />

                    </div>

                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Tên Voucher</th>
                                <th>Giá trị giảm (%)</th>
                                <th>Giá trị đổi</th>
                                <th>Ngày tạo / Ngày hết hạn</th>
                                <th>Trạng thái</th>
                                <th>Hành động</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredVouchers.map((p, index) => (
                                <tr
                                    key={p.id_voucher}
                                >
                                    <td>
                                        {p.id_voucher}
                                    </td>
                                    <td>
                                        <div className={styles.saleChip}>
                                            <i className="fa-solid fa-tag"></i>
                                            {p.ten_voucher}
                                        </div>
                                    </td>
                                    <td>{`${p.phantram_giam}%`}</td>
                                    <td>
                                        <div className={styles.wrapPoint}>
                                            {p.diem_doi}
                                            <i className="fa-solid fa-coins"></i>
                                        </div>
                                    </td>
                                    <td>
                                        <div className={styles.dateColumn}>
                                            <div>{formatDate(p.ngaytao)}</div>
                                            <div className={styles.dateTo}>Đến</div>
                                            <div>{formatDate(p.ngayhethan)}</div>
                                        </div>
                                    </td>

                                    <td>
                                        <span className={p.trangthai === true ? styles.active : styles.inactive}>
                                            {p.trangthai === true ? "Kích hoạt" : "Chưa kích hoạt"}
                                        </span>
                                    </td>

                                    <td >
                                        <div className={styles.actions}>
                                            <BtnAction
                                                title={<i className="fa-solid fa-pen"></i>}
                                                modalContent={({ onClose }) => (
                                                    <VoucherForm
                                                        mode="edit"
                                                        data={p}
                                                        onClose={onClose}
                                                        onSuccess={loadVouchers}
                                                    />
                                                )}
                                            />
                                            <BtnAction
                                                title={<i className="fa-solid fa-trash"></i>}
                                                modalContent={({ onClose }) => (
                                                    <ConfirmDelete
                                                        onCancel={onClose}
                                                        onConfirm={() => deleteVoucher(p.id_voucher, onClose)}
                                                    />
                                                )}
                                            />
                                        </div>
                                    </td>
                                </tr>
                            ))}

                            {/*DANH SÁCH CÓ DỮ LIỆU NHƯNG LỌC KHÔNG TÌM THẤY */}
                            {!loading && vouchers.length > 0 && filteredVouchers.length === 0 && (
                                <tr>
                                    <td colSpan={7} style={{ textAlign: "center", padding: 16 }}>
                                        <i className="fa-solid fa-box-open"></i> Không có dữ liệu phù hợp
                                    </td>
                                </tr>
                            )}

                            {!loading && vouchers.length === 0 && (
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

export default VoucherPage;
