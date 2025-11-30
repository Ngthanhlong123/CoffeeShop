import React, { useState } from "react";
import styles from "./ReportModal.module.css";


export default function ReportModal({ onClose, onPrintDay, onPrintWeek, onPrintMonth }) {
    const [mode, setMode] = useState("day");

    const [date, setDate] = useState("");
    const [start, setStart] = useState("");
    const [end, setEnd] = useState("");
    const [month, setMonth] = useState("");

    function handlePrint() {
        if (mode === "day") {
            if (!date) return alert("Chọn ngày!");
            onPrintDay(date);
        }

        if (mode === "week") {
            if (!start || !end) return alert("Chọn ngày bắt đầu và kết thúc!");
            onPrintWeek(start, end);
        }

        if (mode === "month") {
            if (!month) return alert("Chọn tháng!");
            onPrintMonth(month);
        }

        onClose();
    }

    return (
        <div className={styles.modalContainer}>
            <h3 className={styles.title}>
                Xuất báo cáo doanh thu
                <i className="fa-solid fa-file-excel"></i>
            </h3>

            {/* ----- Radio chọn chế độ ----- */}
            <div className={styles.radioGroup}>
                <label className={`${styles.radioItem} ${mode === "day" && styles.active}`}>
                    <input type="radio" checked={mode === "day"} onChange={() => setMode("day")} />
                    <i class="fa-solid fa-calendar-day"></i>
                    <span>Theo ngày</span>
                </label>

                <label className={`${styles.radioItem} ${mode === "week" && styles.active}`}>
                    <input type="radio" checked={mode === "week"} onChange={() => setMode("week")} />
                    <i className="fa-solid fa-calendar-week"></i>
                    <span>Theo tuần</span>
                </label>

                <label className={`${styles.radioItem} ${mode === "month" && styles.active}`}>
                    <input type="radio" checked={mode === "month"} onChange={() => setMode("month")} />
                    <i className="fa-solid fa-calendar-days"></i>
                    <span>Theo tháng</span>
                </label>
            </div>

            {/* ----- Form tương ứng ----- */}
            <div className={mode === "day" ? styles.show : styles.hide}>
                <div className={styles.formGroup}>
                    <label>Chọn ngày:</label>
                    <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                </div>
            </div>

            <div className={mode === "week" ? styles.show : styles.hide}>
                <div className={styles.formGroup}>
                    <label>Từ ngày:</label>
                    <input type="date" value={start} onChange={(e) => setStart(e.target.value)} />

                    <label>Đến ngày:</label>
                    <input type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
                </div>
            </div>

            <div className={mode === "month" ? styles.show : styles.hide}>
                <div className={styles.formGroup}>
                    <label>Chọn tháng:</label>
                    <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
                </div>
            </div>

            {/* ----- Buttons ----- */}
            <div className={styles.actions}>
                <button className={styles.cancelBtn} onClick={onClose}>
                    <i class="fa-solid fa-arrow-left"></i>
                    Quay lại
                </button>
                <button className={styles.printBtn} onClick={handlePrint}>
                    <i className="fa-solid fa-print"></i>
                </button>
            </div>
        </div>
    );
}
