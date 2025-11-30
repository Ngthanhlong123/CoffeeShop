import styles from "./EditMon.module.css";
import grid from "../../../assets/Grid.module.css";
import { SUPABASE_URL, SUPABASE_HEADERS, supabase } from "../../../config/supabaseConfig";
import React, { useState, useEffect } from "react";

export default function EditMon({ id, onSave, onClose }) {

    const [loaimon, setLoaiMon] = useState([]);
    const [preview, setPreview] = useState("");
    const [monEdit, setMonEdit] = useState({
        tenmon: "", id_loaimon: "", gia: "", mota: "", trangthai: "true", HinhAnh: ""
    });

    // Lấy ra các loại món load lên select
    useEffect(() => {
        fetch(`${SUPABASE_URL}/rest/v1/loaimon`, {
            headers: SUPABASE_HEADERS,
        })
            .then(res => {
                return res.json();
            })
            .then(data => {
                setLoaiMon(data)
            })
            .catch(e => {
                console.error("Fetch lỗi: ", e);
            })
    }, []);

    useEffect(() => {
        fetch(`${SUPABASE_URL}/rest/v1/rpc/get_mon_by_id`, {
            method: "POST",
            headers: SUPABASE_HEADERS,
            body: JSON.stringify({ _id: id })
        })
            .then(r => {
                if (!r.ok)
                    throw new Error("RPC fail");
                return r.json();
            })
            .then(m => setMonEdit({
                tenmon: m.tenmon ?? "",
                id_loaimon: String(m.id_loaimon ?? ""),
                gia: String(m.gia ?? ""),
                mota: m.mota ?? "",
                trangthai: String(m.trangthai ?? "true"),
                HinhAnh: m.hinhanh ?? m.HinhAnh ?? ""
            }))
            .catch(console.error);
    }, [id]);

    const handleFile = (e) => {
        const f = e.target.files?.[0];
        if (f) setPreview(URL.createObjectURL(f));
    };

    const handleSave = async (e) => {
        e.preventDefault(); //chặn reload
        const fd = new FormData(e.currentTarget)

        const file = fd.get("image");

        let hinhanh_url = monEdit.HinhAnh ?? null;

        const getExt = (name) => {
            const ext = name.split(".").pop();
            return ext ? ext.toLowerCase() : "jpg";
        };


        if (file && file.size > 0) {
            const ext = getExt(file.name);
            const path = `${Date.now()}.${ext}`; //đặt tên mới hoàn toàn
            const { error } = await supabase.storage.from("Mon_images").upload(path, file);
            if (error) return alert("Upload lỗi: " + error.message);

            const { data } = supabase.storage.from("Mon_images").getPublicUrl(path);
            hinhanh_url = data.publicUrl;
        }

        const data = {
            _id: id,
            _patch: {
                tenmon: fd.get("ten"),
                id_loaimon: parseInt(fd.get("loaimon")),
                gia: Number(fd.get("gia")),
                mota: fd.get("mota"),
                trangthai: fd.get("trangthai"),
                HinhAnh: hinhanh_url
            }
        }

        const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/update_mon_json`, {
            method: 'POST',
            headers: SUPABASE_HEADERS,
            body: JSON.stringify(data)
        })

        if (!res.ok) {
            const errText = await res.text();
            console.error("RPC fail:", errText);
            alert("Cập nhật thất bại");
            return;
        }
        //?. kiểm tra xem nếu onSave tồn tại và ko phải null/undefined thì mới gọi hàm và ngược lại bỏ qua ko lỗi
        onSave?.();
        onClose?.();
        alert("Cập nhật thành công");
    }

    return (
        <div className={styles.formGrid}>
            <div className={styles.header} role="tablist">
                Thêm món mới
                <i className="fa-solid fa-mug-saucer"></i>
            </div>

            <div className={styles.contentBody}>
                <form onSubmit={handleSave} className={grid.container}>
                    <div className={grid.row}>
                        <div className={`${grid.col} ${grid["col-5"]}`}>
                            <div className={styles.group}>
                                <label className={styles.label}>Hình ảnh</label>
                                {preview ? (
                                    <img src={preview} alt="preview" className={styles.previewImg} />
                                ) : monEdit.HinhAnh ? (
                                    <img src={monEdit.HinhAnh} alt="current" className={styles.previewImg} />
                                ) : (
                                    <div className={styles.previewBox}>(Preview ảnh)</div>
                                )}
                                <input
                                    id="fileImage"
                                    type="file"
                                    accept="image/*"
                                    className={styles.fileInput}
                                    onChange={handleFile}
                                    name="image"
                                />
                                <label htmlFor="fileImage" className={styles.fakeButton}>
                                    <i className="fa-regular fa-image" />
                                    <span>Chọn ảnh…</span>
                                </label>
                            </div>
                        </div>

                        <div className={`${grid.col} ${grid["col-7"]}`}>
                            <div className={styles.groups}>
                                {/* Tên món */}
                                <div className={styles.group}>
                                    <label className={styles.label}>Tên món</label>
                                    <input
                                        placeholder="Ví dụ: Cà phê sữa"
                                        className={styles.input}
                                        name="ten" required
                                        value={monEdit.tenmon}
                                        onChange={(e) => setMonEdit(s => ({ ...s, tenmon: e.target.value }))}
                                    />
                                </div>

                                {/* Loại món */}
                                <div className={styles.group}>
                                    <label className={styles.label}>Loại món</label>
                                    <select
                                        className={styles.input}
                                        name="loaimon"
                                        value={monEdit.id_loaimon}
                                        onChange={(e) => setMonEdit(s => ({ ...s, id_loaimon: e.target.value }))}
                                    >
                                        {loaimon.map((item, index) => {
                                            return (
                                                <option key={item.id_loaimon} value={item.id_loaimon}>{item.tenloaimon}</option>
                                            )
                                        })}
                                    </select>
                                </div>

                                {/* Giá */}
                                <div className={styles.group}>
                                    <label className={styles.label}>Giá (VND)</label>
                                    <input
                                        type="number"
                                        placeholder="ví dụ: 45000"
                                        className={styles.input}
                                        name="gia"
                                        required
                                        value={monEdit.gia}
                                        onChange={(e) => setMonEdit(s => ({ ...s, gia: e.target.value }))}
                                    />
                                </div>

                                {/* Trạng thái */}
                                <div className={styles.group}>
                                    <label className={styles.label}>Trạng thái</label>
                                    <select
                                        value={monEdit.trangthai}
                                        onChange={(e) => setMonEdit(s => ({ ...s, trangthai: e.target.value }))}
                                        className={styles.input}
                                        name="trangthai"
                                    >
                                        <option value="true">Đang bán</option>
                                        <option value="false">Ngừng bán</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div className={`${grid.col} ${grid["col-12"]}`}>
                            <div className={styles.group}>
                                <label className={styles.label}>Mô tả</label>
                                <textarea
                                    placeholder="Mô tả sản phẩm"
                                    className={`${styles.input} ${styles.textarea}`}
                                    name="mota"
                                    rows={3}
                                    value={monEdit.mota}
                                    onChange={(e) => setMonEdit(s => ({ ...s, mota: e.target.value }))}
                                />
                            </div>
                        </div>
                    </div>
                    {/* Footer */}
                    <div className={styles.actionsBar}>
                        <button type="button" className={styles.btnGhost}>Hủy</button>
                        <button type="submit" className={styles.btnPrimary}>Lưu</button>
                    </div>
                </form>
            </div>
        </div>
    );
}
