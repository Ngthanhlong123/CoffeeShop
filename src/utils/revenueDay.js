// revenueDayService.js
import { SUPABASE_URL, SUPABASE_HEADERS } from "../config/supabaseConfig";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

/* =====================================================
   1) LẤY DỮ LIỆU DOANH THU THEO NGÀY — DẠNG .then()
===================================================== */
export function loadRevenueDay(date) {
    if (!date) {
        return Promise.reject("Thiếu ngày báo cáo!");
    }

    return fetch(`${SUPABASE_URL}/rest/v1/rpc/fn_print_doanhthu_ngay`, {
        method: "POST",
        headers: SUPABASE_HEADERS,
        body: JSON.stringify({ input_date: date }),
    })
        .then((res) => res.json())
        .then((data) => {
            return data;     // trả về mảng rows
        })
        .catch((err) => {
            console.error("Lỗi loadRevenueDay:", err);
            throw err;
        });
}

/* =====================================================
   2) XUẤT EXCEL — DẠNG .then()
===================================================== */
export function exportRevenueDayToExcel(date) {
    return loadRevenueDay(date)
        .then((rows) => {
            if (!rows.length) {
                alert("Không có dữ liệu để xuất!");
                return;
            }

            const total = rows.reduce(
                (sum, r) => sum + Number(r.tong_donhang),
                0
            );

            const exportData = [
                ...rows,
                {
                    id_donhang: "",
                    ngay: "",
                    tongtien: "",
                    id_ban: "",
                    id_khachhang: "tong_doanhthu",
                    tong_donhang: total
                }
            ];

            const ws = XLSX.utils.json_to_sheet(exportData);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, "BaoCaoNgay");

            return XLSX.write(wb, { bookType: "xlsx", type: "array" });
        })
        .then((buffer) => {
            if (buffer) {
                saveAs(new Blob([buffer]), `BaoCaoDoanhThuNgay_${date}.xlsx`);
            }
        })
        .catch((err) => {
            console.error("Lỗi exportRevenueDayToExcel:", err);
        });
}
