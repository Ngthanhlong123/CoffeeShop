// revenueWeekService.js
import { SUPABASE_URL, SUPABASE_HEADERS } from "../config/supabaseConfig";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

/* =====================================================
   1) LẤY DỮ LIỆU DOANH THU THEO TUẦN — DẠNG .then()
===================================================== */
export function loadRevenueWeek(startDate, endDate) {
    if (!startDate || !endDate) {
        return Promise.reject("Thiếu ngày bắt đầu hoặc kết thúc!");
    }

    return fetch(`${SUPABASE_URL}/rest/v1/rpc/fn_print_doanhthu_tuan`, {
        method: "POST",
        headers: SUPABASE_HEADERS,
        body: JSON.stringify({
            input_start: startDate,
            input_end: endDate
        }),
    })
        .then((res) => res.json())
        .then((data) => data)   // trả về rows
        .catch((err) => {
            console.error("Lỗi loadRevenueWeek:", err);
            throw err;
        });
}

/* =====================================================
   2) XUẤT EXCEL DOANH THU TUẦN
===================================================== */
export function exportRevenueWeekToExcel(startDate, endDate) {
    return loadRevenueWeek(startDate, endDate)
        .then((rows) => {
            if (!rows.length) {
                alert("Không có dữ liệu để xuất!");
                return;
            }

            // Tính tổng doanh thu tuần
            const total = rows.reduce(
                (sum, r) => sum + Number(r.tong_don_hang),
                0
            );

            // Format bảng Excel giống phiên bản ngày của bạn
            const exportData = [
                ...rows,
                {
                    id_donhang: "",
                    ngay: "",
                    id_ban: "",
                    id_khachhang: "tong_doanhthu",
                    tong_don_hang: total
                }
            ];

            const ws = XLSX.utils.json_to_sheet(exportData);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, "BaoCaoTuan");

            return XLSX.write(wb, { bookType: "xlsx", type: "array" });
        })
        .then((buffer) => {
            if (buffer) {
                saveAs(
                    new Blob([buffer]),
                    `BaoCaoDoanhThuTuan_${startDate}_to_${endDate}.xlsx`
                );
            }
        })
        .catch((err) => {
            console.error("Lỗi exportRevenueWeekToExcel:", err);
        });
}
