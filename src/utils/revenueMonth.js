// revenueMonthService.js
import { SUPABASE_URL, SUPABASE_HEADERS } from "../config/supabaseConfig";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

/* =====================================================
   1) LẤY DỮ LIỆU DOANH THU THEO THÁNG
===================================================== */
export function loadRevenueMonth(month) {
    if (!month) {
        return Promise.reject("Thiếu tháng báo cáo!");
    }

    // chuyển "2025-11" => "2025-11-01"
    const monthStart = `${month}-01`;

    return fetch(`${SUPABASE_URL}/rest/v1/rpc/fn_print_doanhthu_thang`, {
        method: "POST",
        headers: SUPABASE_HEADERS,
        body: JSON.stringify({ input_month: monthStart })
    })
        .then(res => res.json())
        .then(data => data)
        .catch(err => {
            console.error("Lỗi loadRevenueMonth:", err);
            throw err;
        });
}

/* =====================================================
   2) XUẤT EXCEL DOANH THU THÁNG
===================================================== */
export function exportRevenueMonthToExcel(month) {
    return loadRevenueMonth(month)
        .then(rows => {
            if (!rows.length) {
                alert("Không có dữ liệu để xuất!");
                return;
            }

            // tính tổng doanh thu tháng
            const total = rows.reduce(
                (sum, r) => sum + Number(r.tong_don_hang),
                0
            );

            // ----- format Excel tương tự ngày & tuần -----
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
            XLSX.utils.book_append_sheet(
                wb,
                ws,
                `BaoCaoThang_${month.replace(/-/g, "_")}`
            );

            const buffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
            saveAs(
                new Blob([buffer]),
                `BaoCaoDoanhThuThang_${month}.xlsx`
            );
        })
        .catch(err => {
            console.error("Lỗi exportRevenueMonthToExcel:", err);
        });
}
