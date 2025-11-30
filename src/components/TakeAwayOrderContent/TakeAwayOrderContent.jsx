import styles from "./TakeAwayOrderContent.module.css";
import { SUPABASE_HEADERS, SUPABASE_URL } from "../../config/supabaseConfig";
import { useEffect, useState } from "react";
import { formatMoney } from "../../utils/formatMoney";
import Modal from "../Modal/Modal";
import { Loading, Dimmer } from "../Loading/Loading";

export default function TakeAwayOrderContent() {

    // ==========================
    //  STATE CHÍNH
    // ==========================
    const [loading, setLoading] = useState(false);
    const [mon, setMon] = useState([]);
    const [topping, setTopping] = useState([]);

    const [selectedMon, setSelectedMon] = useState(null);
    const [selectedSize, setSelectedSize] = useState("S");
    const [selectedToppings, setSelectedToppings] = useState([]);
    const [noteForItem, setNoteForItem] = useState("");

    const [cart, setCart] = useState([]);

    const [createdOrderId, setCreatedOrderId] = useState(null);
    const [orderStatus, setOrderStatus] = useState(null);

    const [qrContent, setQrContent] = useState("");
    const [openQRModal, setOpenQRModal] = useState(false);

    const TRANG_THAI = {
        CHUA_THANH_TOAN: "CHUA_THANH_TOAN",
        DA_THANH_TOAN: "DA_THANH_TOAN",
        DA_HUY: "DA_HUY"
    };


    // ==========================
    //  LOAD MENU SONG SONG
    // ==========================
    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);

                const [monRes, toppingRes] = await Promise.all([
                    fetch(`${SUPABASE_URL}/rest/v1/mon`, { headers: SUPABASE_HEADERS }),
                    fetch(`${SUPABASE_URL}/rest/v1/topping`, { headers: SUPABASE_HEADERS })
                ]);

                if (!monRes.ok) throw new Error("Lỗi fetch mon");
                if (!toppingRes.ok) throw new Error("Lỗi fetch topping");

                const [monData, toppingData] = await Promise.all([
                    monRes.json(),
                    toppingRes.json()
                ]);

                setMon(monData);
                setTopping(toppingData);
            } catch (err) {
                console.error(err);
                alert("Lỗi tải dữ liệu menu!");
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, []);


    // ==========================
    //  XỬ LÝ MÓN & GIỎ HÀNG
    // ==========================
    const handleSelectMon = (item) => {
        setSelectedMon(item);
        setSelectedSize("S");      // default size khi chọn món
        setSelectedToppings([]);
        setNoteForItem("");
    };

    const toggleTopping = (id) => {
        setSelectedToppings(prev =>
            prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
        );
    };

    const handleAddToCart = () => {
        if (!selectedMon) {
            alert("Vui lòng chọn món!");
            return;
        }

        const selectedToppingDetails = topping.filter(t =>
            selectedToppings.includes(t.id_topping)
        );

        const toppingCost = selectedToppingDetails.reduce(
            (sum, t) => sum + (t.giatang || 0),
            0
        );

        const extraSizeCost =
            selectedSize === "L" ? 5000 :
                selectedSize === "M" ? 3000 : 0;

        const price = selectedMon.gia + extraSizeCost + toppingCost;

        const newItem = {
            id: typeof crypto !== "undefined" && crypto.randomUUID
                ? crypto.randomUUID()
                : `${Date.now()}_${Math.random()}`,
            mon: selectedMon,
            size: selectedSize,
            toppings: selectedToppingDetails,
            quantity: 1,
            price,
            note: noteForItem.trim()
        };

        setCart(prev => [...prev, newItem]);

        // Reset chọn món
        setSelectedMon(null);
        setSelectedToppings([]);
        setNoteForItem("");
    };

    const updateQty = (id, type) => {
        setCart(prev =>
            prev.map(item =>
                item.id === id
                    ? { ...item, quantity: Math.max(1, item.quantity + (type === "+" ? 1 : -1)) }
                    : item
            )
        );
    };

    const removeFromCart = (id) => {
        setCart(prev => prev.filter(item => item.id !== id));
    };


    // ==========================
    //  TÍNH TỔNG TIỀN
    // ==========================
    const tongTien = cart.reduce((sum, c) => sum + c.price * c.quantity, 0);


    // ==========================
    //  TẠO ĐƠN HÀNG
    // ==========================
    const handleCreateOrder = async () => {
        if (cart.length === 0) {
            alert("Giỏ hàng đang trống!");
            return;
        }

        try {
            const payload = {
                tongtien: tongTien,
                trangthai: TRANG_THAI.CHUA_THANH_TOAN,
                loaidon: "MANG_VE",
                thoigian: new Date().toISOString()
            };

            const resDon = await fetch(`${SUPABASE_URL}/rest/v1/donhang`, {
                method: "POST",
                headers: { ...SUPABASE_HEADERS, Prefer: "return=representation" },
                body: JSON.stringify(payload)
            });

            if (!resDon.ok) {
                const errText = await resDon.text();
                console.error("Lỗi tạo đơn:", errText);
                throw new Error("Không tạo được đơn hàng!");
            }

            const donData = await resDon.json();
            const id = donData[0]?.id_donhang;

            if (!id) {
                throw new Error("Không lấy được id đơn hàng!");
            }

            setCreatedOrderId(id);
            setOrderStatus(TRANG_THAI.CHUA_THANH_TOAN);

            const details = cart.map(item => ({
                id_donhang: id,
                id_mon: item.mon.id_mon,
                soluong: item.quantity,
                giaban: item.price,
                tuychon_json: {
                    size: item.size,
                    ghichu: item.note,
                    topping: item.toppings.map(t => t.tentopping)
                }
            }));

            const resCT = await fetch(`${SUPABASE_URL}/rest/v1/chitietdonhang`, {
                method: "POST",
                headers: SUPABASE_HEADERS,
                body: JSON.stringify(details)
            });

            if (!resCT.ok) {
                const errText = await resCT.text();
                console.error("Lỗi tạo chi tiết đơn:", errText);
                throw new Error("Không tạo được chi tiết đơn hàng!");
            }

            const bank = "ACB";
            const stk = "28188037";

            const amount = tongTien;
            const addInfo = encodeURIComponent(`TT_DON_HANG_${id}`);
            const accountName = encodeURIComponent("NGUYEN THANH LONG");

            const qrLink =
                `https://img.vietqr.io/image/${bank}-${stk}-compact.png?amount=${amount}&addInfo=${addInfo}&accountName=${accountName}`;

            setQrContent(qrLink);
            setOpenQRModal(true);
        } catch (err) {
            console.error("Lỗi khi tạo đơn:", err);
            alert("Lỗi khi tạo đơn!");
        }
    };


    // ==========================
    //  THANH TOÁN
    // ==========================
    const confirmPayment = async () => {
        if (!createdOrderId) return;

        const res = await fetch(
            `${SUPABASE_URL}/rest/v1/donhang?id_donhang=eq.${createdOrderId}`,
            {
                method: "PATCH",
                headers: {
                    ...SUPABASE_HEADERS,
                    "Prefer": "return=representation",
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    trangthai: TRANG_THAI.DA_THANH_TOAN
                })
            }
        );

        if (res.ok) {
            setOrderStatus(TRANG_THAI.DA_THANH_TOAN);

            // ĐÓNG MODAL QR
            setOpenQRModal(false);

            // Xóa giỏ sau thanh toán
            setCart([]);

            // Reset chọn món
            setSelectedMon(null);
            setSelectedToppings([]);
            setNoteForItem("");
            alert("Thanh toán thành công!");
        } else {
            const error = await res.text();
            console.error("Lỗi Supabase:", error);
            alert("Lỗi thanh toán!");
        }
    };

    return (
        <>
            {openQRModal && (
                <Modal onClose={() => setOpenQRModal(false)}>
                    <div style={{ textAlign: "center", padding: 20 }}>
                        <h2>Quét QR để thanh toán</h2>

                        {qrContent && (
                            <img
                                src={qrContent}
                                alt="QR thanh toán"
                                style={{
                                    width: 260,
                                    height: 260,
                                    borderRadius: 12,
                                    margin: "20px 0"
                                }}
                            />
                        )}

                        <p>Mã đơn: #{createdOrderId}</p>
                        <p><b>Tổng tiền: {formatMoney(tongTien)}</b></p>

                        <button
                            onClick={confirmPayment}
                            style={{
                                marginTop: 15,
                                width: "100%",
                                padding: "12px 0",
                                background: "#28a745",
                                color: "white",
                                border: "none",
                                borderRadius: 8,
                                cursor: "pointer",
                                fontSize: 16
                            }}
                        >
                            Xác nhận thanh toán
                        </button>
                    </div>
                </Modal>
            )}

            {/* ======================== MAIN LAYOUT ======================== */}
            <Dimmer show={loading}>
                <div className={styles.container}>
                    {/* LEFT MENU */}
                    <div className={styles.menuPanel}>
                        <div className={styles.menuTitle}>
                            <i className="fa-solid fa-list"></i>
                            <span>Thực đơn</span>
                        </div>
                        <div className={styles.menuHeader}>
                            <input className={styles.search} placeholder="Tìm món..." />
                            <select className={styles.filter}>
                                <option>Tất cả loại</option>
                                <option>Cà phê</option>
                                <option>Trà sữa</option>
                                <option>Đá xay</option>
                            </select>
                        </div>

                        <div className={styles.menuGrid}>
                            {mon.map((i) => {
                                const isActive = selectedMon?.id_mon === i.id_mon;

                                return (
                                    <div
                                        key={i.id_mon}
                                        onClick={() => i.trangthai !== false && handleSelectMon(i)}
                                        className={[
                                            styles.card,
                                            isActive ? styles.activeCard : "",
                                            isActive ? styles.animate : "",
                                            !i.trangthai ? styles.disabledCard : ""
                                        ].join(" ")}
                                    >

                                        <img src={i.HinhAnh} alt={i.tenmon} />

                                        <div className={styles.cardInfo}>
                                            <h4>{`#${i.id_mon} - ${i.tenmon}`}</h4>
                                            <p className={styles.price}>{`Giá: ${formatMoney(i.gia)}`}</p>

                                            {i.mota && (
                                                <div className={styles.descBox}>
                                                    <label>Mô tả:</label>
                                                    <p className={styles.desc}>{i.mota}</p>
                                                </div>
                                            )}

                                            <span className={i.trangthai ? styles.statusOn : styles.statusOff}>
                                                {i.trangthai ? "Đang bán" : "Ngưng bán"}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>


                    {/* CENTER OPTIONS */}
                    <div className={styles.optionPanel}>
                        <div className={styles.menuTitle}>
                            <i className="fa-solid fa-layer-group"></i>
                            <span>Món ăn kèm</span>
                        </div>

                        {!selectedMon && (
                            <div className={styles.noProduct}>
                                <i className="fa-solid fa-mug-hot"></i>
                                <span>Chưa chọn món...</span>
                            </div>
                        )}

                        {selectedMon && (
                            <>
                                <div className={styles.fadeInBox}>
                                    {/* Size */}
                                    <div className={styles.optSection}>
                                        <h4>Sizes</h4>
                                        <div className={styles.sizeGroup}>
                                            {["S", "M", "L"].map(s => (
                                                <button
                                                    key={s}
                                                    className={selectedSize === s ? styles.sizeBtnActive : styles.sizeBtn}
                                                    onClick={() => setSelectedSize(s)}
                                                >
                                                    {s}
                                                    <div>
                                                        {s === "S"
                                                            ? `${formatMoney(0)}`
                                                            : s === "L"
                                                                ? `+ ${formatMoney(5000)}`
                                                                : `+ ${formatMoney(3000)}`}
                                                    </div>
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Toppings */}
                                    <div className={`${styles.optSection} ${styles.toppingSection}`}>
                                        <h4>Toppings</h4>
                                        <div className={styles.toppingList}>
                                            {topping.map((t) => (
                                                <label
                                                    key={t.id_topping}
                                                    className={t.trangthai === false ? styles.toppingDisabled : ""}
                                                >
                                                    <input
                                                        type="checkbox"
                                                        disabled={t.trangthai === false}
                                                        checked={selectedToppings.includes(t.id_topping)}
                                                        onChange={() => toggleTopping(t.id_topping)}
                                                    />

                                                    {t.tentopping} ({formatMoney(t.giatang)})

                                                    {t.trangthai === false && (
                                                        <span className={styles.toppingTagOff}>
                                                            <i className="fa-solid fa-circle-xmark"></i> Ngưng bán
                                                        </span>
                                                    )}
                                                </label>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Note */}
                                    <div className={styles.optSection}>
                                        <h4>Ghi chú món</h4>
                                        <textarea
                                            className={styles.noteInput}
                                            placeholder="VD: Ít đá, ít ngọt, không đường..."
                                            value={noteForItem}
                                            onChange={(e) => setNoteForItem(e.target.value)}
                                        />
                                    </div>
                                </div>

                                <button className={styles.btnAddToCart} onClick={handleAddToCart}>
                                    <span>Thêm vào giỏ hàng</span>
                                    <i className="fa-solid fa-right-long"></i>
                                </button>
                            </>
                        )}
                    </div>


                    {/* RIGHT CART */}
                    <div className={styles.cartPanel}>
                        <div className={styles.menuTitle}>
                            <i className="fa-solid fa-cart-shopping"></i>
                            <span>Giỏ hàng</span>
                        </div>

                        {cart.length === 0 && (
                            <div className={styles.noProduct}>
                                <i className="fa-solid fa-basket-shopping"></i>
                                <span>Chưa có món nào trong giỏ...</span>
                            </div>
                        )}

                        {cart.length > 0 && (
                            <div className={`${styles.fadeInBox} ${styles.wrapCart}`}>
                                <div>
                                    {cart.map((c) => (
                                        <div className={styles.cartItem} key={c.id}>
                                            <button
                                                className={styles.removeTopBtn}
                                                onClick={() => removeFromCart(c.id)}
                                            >
                                                <i className="fa-solid fa-xmark"></i>
                                            </button>

                                            <div className={styles.cartImgWrap}>
                                                <img src={c.mon.HinhAnh} alt={c.mon.tenmon} />
                                            </div>

                                            <div className={styles.cartInfo}>
                                                <div className={styles.cartName}>{c.mon.tenmon}</div>

                                                <div className={styles.sub}>
                                                    Size {c.size}
                                                    {c.toppings.length > 0 &&
                                                        " · " + c.toppings.map(t => t.tentopping).join(", ")}
                                                </div>

                                                {c.note && (
                                                    <div className={styles.noteCart}>
                                                        <i className="fa-solid fa-note-sticky"></i> {c.note}
                                                    </div>
                                                )}
                                            </div>

                                            <div className={styles.actions}>
                                                <button onClick={() => updateQty(c.id, "-")}>-</button>
                                                <span>{c.quantity}</span>
                                                <button onClick={() => updateQty(c.id, "+")}>+</button>
                                            </div>

                                            <div className={styles.priceWrap}>
                                                <span className={styles.price}>
                                                    {formatMoney(c.price * c.quantity)}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className={styles.cartFooter}>
                                    <div className={styles.total}>
                                        Tổng tiền: <b>{formatMoney(tongTien)}</b>
                                    </div>

                                    <div className={styles.cartFooterButtons}>
                                        <button
                                            className={styles.btnCreate}
                                            onClick={handleCreateOrder}
                                        >
                                            <i className="fa-solid fa-money-bill-wave"></i>
                                            <span>Thanh toán</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </Dimmer>

            <Loading show={loading} />
        </>
    );
}
