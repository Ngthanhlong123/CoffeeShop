import { useState, useEffect } from "react";
import styles from "./AssignmentForm.module.css";
import Select from "react-select";
import emailjs from "emailjs-com";
import { SUPABASE_HEADERS, SUPABASE_URL } from "../../config/supabaseConfig";
export default function AssignmentForm({
    mode = "add",
    data = {},
    onClose,
    onSuccess
}) {

    // ===== STATE =====
    const [employees, setEmployees] = useState([]);
    const [shift, setShift] = useState([]);

    const [employee, setEmployee] = useState(null);
    const [calam, setCalam] = useState("");
    const [ngay, setNgay] = useState("");
    const [vitri, setVitri] = useState("");

    // ===== FETCH NHÂN VIÊN =====
    useEffect(() => {
        fetch(`${SUPABASE_URL}/rest/v1/nhanvien`, { headers: SUPABASE_HEADERS })
            .then(res => res.json())
            .then(setEmployees);
    }, []);

    // ===== FETCH CA LÀM =====
    useEffect(() => {
        fetch(`${SUPABASE_URL}/rest/v1/calam`, { headers: SUPABASE_HEADERS })
            .then(res => res.json())
            .then(setShift);
    }, []);




    // ===== LOAD DATA KHI EDIT =====
    useEffect(() => {
        if (mode === "edit" && data && employees.length > 0) {

            const employeeOptionsTemp = employees.map(e => ({
                value: e.id_nhanvien,
                email: e.email,
                hoten: e.hoten,
                position: e.vitrilam,
                label: (
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <img
                            src={
                                e.anhdaidien
                                    ? e.anhdaidien
                                    : "https://rubeafovywlrgxblfmlr.supabase.co/storage/v1/object/public/avatar/avatar.png"
                            }
                            style={{
                                width: 35,
                                height: 35,
                                borderRadius: "50%",
                                objectFit: "cover"
                            }}
                        />
                        <span>{e.hoten}</span>
                        <span style={{ opacity: 0.6 }}>({e.id_nhanvien})</span>
                    </div>
                )
            }));

            const found = employeeOptionsTemp.find(
                (x) => x.value === data.id_nhanvien
            );

            if (found) {
                setEmployee(found);
                setVitri(found.position);
            }

            setNgay(data.ngay?.split("T")[0] || "");
            setCalam(data.id_calam);
        }
    }, [mode, data, employees]);

    // ===== OPTIONS NHÂN VIÊN =====
    const employeeOptions = employees.map(e => ({
        value: e.id_nhanvien,
        email: e.email,
        hoten: e.hoten,
        position: e.vitrilam,

        // label có avatar + tên
        label: (
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <img
                    src={
                        e.anhdaidien
                            ? e.anhdaidien
                            : "https://rubeafovywlrgxblfmlr.supabase.co/storage/v1/object/public/avatar/avatar.png"
                    }
                    style={{
                        width: 35,
                        height: 35,
                        borderRadius: "50%",
                        objectFit: "cover"
                    }}
                />
                <span>{e.hoten}</span>
                <span style={{ opacity: 0.6 }}>({e.id_nhanvien})</span>
            </div>
        )
    }));


    // ===== GỬI EMAIL =====
    const sendEmail = (email, name, ngay, calam, vitri) => {
        return emailjs.send(
            "service_yce4uas",   // service ID
            "template_9860ywd",  // template ID
            {
                to_email: email,
                to_name: name,
                ngay,
                calam,
                vitri
            },
            "1aoLTAWuTm4HprffV"  // public key
        );
    };

    const checkDuplicate = async () => {
        const res = await fetch(
            `${SUPABASE_URL}/rest/v1/phancong?select=id_nhanvien&id_nhanvien=eq.${employee.value}&ngay=eq.${ngay}&id_calam=eq.${calam}`,
            { headers: SUPABASE_HEADERS }
        );
        const data = await res.json();
        return data.length > 0;
    };

    // ===== SUBMIT =====
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!employee) return alert("Vui lòng chọn nhân viên!");
        if (!ngay) return alert("Vui lòng chọn ngày!");
        if (!calam) return alert("Vui lòng chọn ca làm!");

        const payload = {
            ngay,
            id_calam: Number(calam),
            id_nhanvien: employee.value,
            vai_tro: vitri
        };

        // ===== CHECK TRÙNG LỊCH =====
        if (await checkDuplicate()) {
            return alert("Nhân viên này đã có lịch trong ca & ngày này!");
        }

        // Lấy nhân viên để gửi email
        const emp = employeeOptions.find(x => x.value === employee.value);
        const shiftObj = shift.find(x => x.id_calam === Number(calam));

        try {
            let res;

            // ===== MODE: ADD =====
            if (mode === "add") {
                res = await fetch(`${SUPABASE_URL}/rest/v1/phancong`, {
                    method: "POST",
                    headers: {
                        ...SUPABASE_HEADERS,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(payload)
                });

                if (!res.ok) throw new Error("Add failed!");

                alert("Tạo phân công thành công!");

                // gửi email
                if (emp?.email) {
                    sendEmail(
                        emp.email,
                        emp.hoten,
                        ngay,
                        `${shiftObj.start_at} - ${shiftObj.end_at}`,
                        vitri
                    ).then(() => alert("📩 Đã gửi email thông báo!"));
                }
            }

            // ===== MODE: EDIT =====
            if (mode === "edit") {
                res = await fetch(
                    `${SUPABASE_URL}/rest/v1/phancong?ngay=eq.${data.ngay}&id_calam=eq.${data.id_calam}&id_nhanvien=eq.${data.id_nhanvien}`,
                    {
                        method: "PATCH",
                        headers: {
                            ...SUPABASE_HEADERS,
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify(payload)
                    }
                );

                if (!res.ok) throw new Error("Edit failed!");

                alert("Cập nhật phân công thành công!");

                if (emp?.email) {
                    sendEmail(
                        emp.email,
                        emp.hoten,
                        ngay,
                        `${shiftObj.start_at} - ${shiftObj.end_at}`,
                        vitri
                    ).then(() => alert("📩 Đã gửi email cập nhật!"));
                }
            }

            onSuccess?.();
            onClose?.();

        } catch (err) {
            console.error(err);
            alert("Không thể gửi dữ liệu lên Supabase!");
        }
    };

    return (
        <div className={styles.wrap}>
            <h2 className={styles.title}>
                {mode === "add" ? "Tạo phân công" : "Sửa phân công"}
            </h2>

            <form className={styles.form} onSubmit={handleSubmit}>

                {/* NHÂN VIÊN */}
                <div className={styles.field}>
                    <label>Nhân viên <span className={styles.required}>*</span></label>
                    <Select
                        options={employeeOptions}
                        value={employee}
                        onChange={(op) => {
                            setEmployee(op);
                            setVitri(op?.position || "");
                        }}
                        isDisabled={mode === "edit"}
                        placeholder="-- Chọn nhân viên --"
                    />
                </div>

                {/* NGÀY */}
                <div className={styles.field}>
                    <label>Ngày <span className={styles.required}>*</span></label>
                    <input
                        type="date"
                        value={ngay}
                        className={styles.input}
                        onChange={(e) => setNgay(e.target.value)}
                    />
                </div>

                {/* CA LÀM */}
                <div className={styles.field}>
                    <label>Ca làm <span className={styles.required}>*</span></label>
                    <select
                        value={calam}
                        className={styles.input}
                        onChange={(e) => setCalam(e.target.value)}
                    >
                        <option value="" disabled>-- Chọn ca --</option>
                        {shift.map(s => (
                            <option key={s.id_calam} value={s.id_calam}>
                                {s.start_at} - {s.end_at}
                            </option>
                        ))}
                    </select>
                </div>

                {/* VỊ TRÍ */}
                <div className={styles.field}>
                    <label>Vị trí</label>
                    <input type="text" className={styles.input} value={vitri} readOnly placeholder="-- Chọn nhân viên sẽ hiển thị --" />
                </div>

                {/* BUTTONS */}
                <div className={styles.actions}>
                    <button type="button" className={styles.btnGhost} onClick={onClose}>
                        Hủy
                    </button>
                    <button type="submit" className={styles.btnPrimary}>
                        {mode === "add" ? "Tạo phân công" : "Lưu thay đổi"}
                    </button>
                </div>

            </form>
        </div>
    );
}
