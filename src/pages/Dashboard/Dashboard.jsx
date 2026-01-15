import React, { useState, useEffect } from "react";
import styles from "./Dashboard.module.css";
import grid from "../../assets/Grid.module.css";
import ChartComponent from "../../components/ChartDashBoard";
import ColumnChart from "../../components/ColumnChart/ColumnChart";
import { SUPABASE_URL, SUPABASE_HEADERS } from "../../config/supabaseConfig";
import { data } from "react-router-dom";
import { formatMoney } from "../../utils/formatMoney";
import { formatTime } from "../../utils/formatTime";
import { Loading, Dimmer } from "../../components/Loading/Loading";

function Dashboard() {
    const [activeChart, setActiveChart] = useState("weekly");
    const [staffToday, setStaffToday] = useState([]);
    const [topProducts, setTopProducts] = useState([]);
    const [topLikes, setTopLikes] = useState([]);
    const [dashboard, setDashboard] = useState(null);
    const [loading, setloading] = useState(false);

    const [orders, setOrders] = useState([]);
    const paidOrders = orders.filter(
        (o) => o.trangthai === "DA_THANH_TOAN"
    );

    useEffect(() => {
        setloading(true);

        Promise.all([
            fetch(`${SUPABASE_URL}/rest/v1/rpc/fn_dashboard_summary`, {
                method: "POST",
                headers: { ...SUPABASE_HEADERS, "Content-Type": "application/json" },
            }),
            fetch(`${SUPABASE_URL}/rest/v1/donhang`, { headers: SUPABASE_HEADERS }),
            fetch(`${SUPABASE_URL}/rest/v1/view_chitiet_phancong`, { headers: SUPABASE_HEADERS }),
            fetch(`${SUPABASE_URL}/rest/v1/rpc/fn_top_sanpham_banchay`, {
                method: "POST",
                headers: { ...SUPABASE_HEADERS, "Content-Type": "application/json" },
            }),
            fetch(`${SUPABASE_URL}/rest/v1/view_top_like`, { headers: SUPABASE_HEADERS }),
        ])
            .then(([dashboardRes, ordersRes, staffRes, topProductRes, topLikeRes]) =>
                Promise.all([
                    dashboardRes.json(),
                    ordersRes.json(),
                    staffRes.json(),
                    topProductRes.json(),
                    topLikeRes.json(),
                ])
            )
            .then(([dashboardData, ordersData, staffData, topProductsData, topLikesData]) => {
                setDashboard(dashboardData[0]);
                setOrders(ordersData);
                setStaffToday(staffData);
                setTopProducts(topProductsData);
                setTopLikes(topLikesData)
            })
            .catch((err) => {
                console.error("Lỗi tải dữ liệu dashboard:", err);
            })
            .finally(() => setloading(false));
    }, []);

    function groupByTimeOfDay(orders) {
        const groups = {
            "Khuya (0h–6h)": 0,
            "Sáng (6h–12h)": 0,
            "Trưa (12h–18h)": 0,
            "Tối (18h–24h)": 0,
        };

        const todayStr = new Date().toISOString().split("T")[0];

        orders.forEach((o) => {
            const d = new Date(o.thoigian);
            if (isNaN(d.getTime())) return;

            const orderDay = d.toISOString().split("T")[0];
            if (orderDay !== todayStr) return;

            const hour = d.getHours();

            const money = parseFloat(
                String(o.tongtien).replace(/[,.]/g, "")
            ) || 0;

            if (hour < 6) groups["Khuya (0h–6h)"] += money;
            else if (hour < 12) groups["Sáng (6h–12h)"] += money;
            else if (hour < 18) groups["Trưa (12h–18h)"] += money;
            else groups["Tối (18h–24h)"] += money;
        });

        return Object.entries(groups).map(([label, tong_tien]) => ({
            label,
            tong_tien,
        }));
    }



    function groupByWeekday(orders) {
        // 7 ngày trong tuần (Mon → Sun)
        const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
        const result = Object.fromEntries(days.map(d => [d, 0]));

        // Lấy mốc đầu tuần (Monday)
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

        const startOfWeek = new Date(today);
        const weekday = today.getDay(); // 0=Sun, 1=Mon...
        const offsetToMonday = (weekday + 6) % 7; // chuyển Sunday=6
        startOfWeek.setDate(today.getDate() - offsetToMonday);

        // Duyệt từng đơn
        for (const order of orders) {
            const d = new Date(order.thoigian);
            if (isNaN(d.getTime())) continue;

            // Loại giờ, chỉ lấy yyyy-mm-dd
            const localDate = new Date(d.getFullYear(), d.getMonth(), d.getDate());

            // Nếu đơn nằm trong tuần hiện tại
            if (localDate >= startOfWeek && localDate <= today) {
                // Lấy thứ theo local
                const dayIndex = localDate.getDay(); // 0->Sun ... 6->Sat
                const mappedDay = days[(dayIndex + 6) % 7]; // map Sun→6, Mon→0, Tue→1...

                // Parse tiền an toàn
                const money = parseFloat(String(order.tongtien).replace(/[,\.]/g, "")) || 0;

                result[mappedDay] += money;
            }
        }

        // 4️⃣ Convert sang array cho chart
        return days.map((day) => ({
            label: day,
            tong_tien: result[day],
        }));
    }


    function groupByWeekOfMonth(orders) {
        // Khởi tạo 4 tuần đầu tiên trong tháng
        const result = {
            "Tuần 1": 0,
            "Tuần 2": 0,
            "Tuần 3": 0,
            "Tuần 4": 0,
            "Tuần 5": 0, // nếu tháng có hơn 28 ngày
        };

        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();

        // Duyệt qua từng đơn hàng
        for (const order of orders) {
            const d = new Date(order.thoigian);
            const money = Number(order.tongtien) || 0;

            // Bỏ qua nếu đơn hàng không thuộc tháng hiện tại
            if (d.getMonth() !== currentMonth || d.getFullYear() !== currentYear) continue;

            // Lấy tuần thứ mấy trong tháng
            const week = Math.ceil(d.getDate() / 7);
            result[`Tuần ${week}`] += money;
        }

        // Trả ra mảng cho biểu đồ
        return Object.entries(result).map(([label, tong_tien]) => ({
            label,
            tong_tien,
        }));
    }

    const resultDay = groupByTimeOfDay(paidOrders)
    const resultWeek = groupByWeekday(paidOrders)
    const resultMonth = groupByWeekOfMonth(paidOrders)

    const chenhlechHomNay =
        (dashboard?.thu_nhap_hom_nay || 0) - (dashboard?.thu_nhap_hom_qua || 0);

    const chenhlechHomQua =
        (dashboard?.thu_nhap_hom_qua || 0) - (dashboard?.thu_nhap_hom_nay || 0);

    return (
        <>
            <Dimmer show={loading}>
                <div className={styles.dashboard}>
                    {/* --- Cards --- */}
                    <div className={styles.row}>
                        <div className={styles.card}>
                            <h3>Doanh thu hôm nay: </h3>
                            <p>{formatMoney(dashboard?.thu_nhap_hom_nay)}</p>
                            <span
                                className={`${styles.percent} ${chenhlechHomNay >= 0 ? styles.up : styles.down
                                    }`}
                            >
                                {chenhlechHomNay >= 0 ? "+" : "-"}
                                {formatMoney(Math.abs(chenhlechHomNay))}
                            </span>
                            <i className={`fa-solid fa-coins ${styles.icon}`}></i>
                        </div>
                        <div className={styles.card}>
                            <h3>Doanh thu hôm qua:</h3>
                            <p>{formatMoney(dashboard?.thu_nhap_hom_qua)}</p>
                            <span
                                className={`${styles.percent} ${chenhlechHomQua >= 0 ? styles.up : styles.down
                                    }`}
                            >
                                {chenhlechHomQua >= 0 ? "+" : "-"}
                                {formatMoney(Math.abs(chenhlechHomQua))}
                            </span>
                            <i className={`fa-solid fa-coins ${styles.icon}`}></i>
                        </div>
                        <div className={styles.card}>
                            <h3>Đơn hàng hôm nay:</h3>
                            <p>{dashboard?.don_hang_hom_nay}</p>
                            <i className={`fa-solid fa-cart-shopping ${styles.icon}`}></i>
                            <div>....</div>
                        </div>
                        <div className={styles.card}>
                            <h3>Số lượng bàn trống:</h3>
                            <p>{dashboard?.ban_trong}</p>
                            <i className={`fa-solid fa-calendar-days ${styles.icon}`}></i>
                            <div>....</div>
                        </div>
                    </div>

                    {/* --- Middle Section: Employees + Chart --- */}
                    <div className={styles.row}>
                        <div className={styles.tableList}>
                            <h3>
                                Nhân viên có ca làm trong hôm nay
                                <i className="fa-solid fa-alarm-clock"></i>
                            </h3>
                            <div className={styles.tableWrapper}>
                                <table className={styles.table}>
                                    <thead>
                                        <tr>
                                            <th>Ảnh</th>
                                            <th>Thông tin</th>
                                            <th>Vị trí</th>
                                            <th>Ca làm</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {staffToday.length === 0 ? (
                                            <tr>
                                                <td colSpan={4} style={{ textAlign: "center", padding: "20px", color: "#999" }}>
                                                    <i className="fa-solid fa-circle-exclamation" style={{ marginRight: 8 }}></i>
                                                    Không có nhân viên nào làm hôm nay
                                                </td>
                                            </tr>
                                        ) : (
                                            staffToday.map((item) => (
                                                <tr key={`${item.ngay}-${item.id_nhanvien}-${item.id_calam}`}>
                                                    <td style={{ width: "10%" }}>
                                                        <div className={styles.avaUser}>
                                                            <img src={item.anhdaidien ? item.anhdaidien : "https://rubeafovywlrgxblfmlr.supabase.co/storage/v1/object/public/avatar/avatar.png"} alt={item.hoten} className={styles.avatar} />
                                                        </div>
                                                    </td>

                                                    <td style={{ width: "20%" }}>
                                                        <div className={styles.infoStaff}>
                                                            <div className={styles.nameStaff}>{item.hoten}</div>
                                                            <div className={styles.phoneStaff}>
                                                                <i className="fa-solid fa-phone"></i> {item.sdt}
                                                            </div>
                                                        </div>
                                                    </td>

                                                    <td style={{ width: "30%" }}>{item.vai_tro}</td>

                                                    <td style={{ width: "40%" }}>
                                                        <span className={styles.confirmed}>
                                                            {`${formatTime(item.start_at)}H - ${formatTime(item.end_at)}H`}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div className={styles.cardChart}>
                            <h3 className={styles.title}>
                                Thống kê doanh thu
                                <i style={{ marginLeft: 6 }} className="fa-solid fa-chart-line"></i>
                            </h3>
                            <div className={styles.chartButtons}>
                                <button
                                    className={activeChart === "daily" ? styles.active : ""}
                                    onClick={() => setActiveChart("daily")}
                                >
                                    Ngày
                                </button>
                                <button
                                    className={activeChart === "weekly" ? styles.active : ""}
                                    onClick={() => setActiveChart("weekly")}
                                >
                                    Tuần
                                </button>
                                <button
                                    className={activeChart === "monthly" ? styles.active : ""}
                                    onClick={() => setActiveChart("monthly")}
                                >
                                    Tháng
                                </button>
                            </div>

                            <div className={styles.chartContainer}>
                                {activeChart === "daily" && (
                                    <ChartComponent
                                        labels={resultDay.map((r) => r.label)}
                                        data={resultDay.map((r) => r.tong_tien)}
                                        color="#2c2c2c"
                                    />
                                )}
                                {activeChart === "weekly" && (
                                    <ChartComponent
                                        labels={resultWeek.map(r => r.label)}
                                        data={resultWeek.map(r => r.tong_tien)}
                                        color="#2c2c2c"

                                    />
                                )}
                                {activeChart === "monthly" && (
                                    <ChartComponent
                                        labels={resultMonth.map((r) => r.label)}
                                        data={resultMonth.map((r) => r.tong_tien)}
                                        color="#2c2c2c"
                                    />
                                )}
                            </div>
                        </div>
                    </div>

                    {/* --- Bottom Section: Menu Items + Chart --- */}
                    <div className={styles.row}>
                        <div className={styles.tableList}>
                            <h3>
                                Top 5 sản phẩm bán chạy nhất
                                <i className="fa-solid fa-crown"></i>
                            </h3>
                            <table className={styles.table}>
                                <thead>
                                    <tr>
                                        <th>Ảnh</th>
                                        <th>Tên</th>
                                        <th>Số lượng</th>
                                        <th>Doanh thu</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {topProducts.map((item) => {
                                        return (
                                            <tr key={item.id_mon}>
                                                <td>
                                                    <div className={styles.avaUser}>
                                                        <img src={item.HinhAnh} alt={item.tenmon} className={styles.avatar} />
                                                    </div>
                                                </td>
                                                <td>{item.tenmon}</td>
                                                <td>{item.tong_soluong}</td>
                                                <td >
                                                    <div className={styles.confirmed}>{formatMoney(item.tong_doanhthu)}</div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        <div className={styles.wrapPieChart}>
                            <ColumnChart
                                title="Top 5 sản phẩm có lượng tương tác cao nhất"
                                labels={topLikes.map(item => item.tenmon)}
                                data={topLikes.map(item => item.so_luot_danhgia)}
                                theme="charcoal"
                            />

                        </div>
                    </div>

                </div>
            </Dimmer>

            <Loading show={loading} />
        </>
    );
}

export default Dashboard;
