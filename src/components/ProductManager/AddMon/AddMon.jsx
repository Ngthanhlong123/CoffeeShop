import { useEffect, useState } from "react";
import { SUPABASE_URL, SUPABASE_HEADERS, supabase } from "../../../config/supabaseConfig";
import styles from "./AddMon.module.css";
import grid from "../../../assets/Grid.module.css";

export default function AddMon({ onSave, onClose }) {

  const [loaimon, setLoaiMon] = useState([]);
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

  const [preview, setPreview] = useState("");
  const handleFile = (e) => {
    const f = e.target.files?.[0];
    if (f) setPreview(URL.createObjectURL(f));
  };

  const handleSave = async (e) => {
    e.preventDefault(); //chặn reload
    const fd = new FormData(e.currentTarget)

    const file = fd.get("image");

    let hinhanh_url = null;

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
    else {
      alert("Ảnh đang trống ko thể thêm")
    }

    const data = {
      tenmon: fd.get("ten"),
      id_loaimon: parseInt(fd.get("loaimon")),
      gia: fd.get("gia"),
      mota: fd.get("mota"),
      trangthai: fd.get("trangthai"),
      HinhAnh: hinhanh_url
    }

    console.log(data)

    const res = await fetch(`${SUPABASE_URL}/rest/v1/mon`, {
      method: 'POST',
      headers: SUPABASE_HEADERS,
      body: JSON.stringify(data)
    })

    if (!res.ok) {
      alert("Thêm món thất bại")
    }
    onSave?.();
    onClose?.();
    alert("Thêm món thành công")
  }

  return (
    <div className={styles.formGrid}>
      <div className={styles.header} role="tablist">
        Thêm món mới
        <i class="fa-solid fa-mug-saucer"></i>
      </div>

      <div className={styles.contentBody}>
        <form onSubmit={handleSave} className={grid.container}>
          <div className={grid.row}>
            <div className={`${grid.col} ${grid["col-5"]}`}>
              <div className={styles.group}>
                <label className={styles.label}>Hình ảnh</label>
                {preview ? (
                  <img src={preview} alt="preview" className={styles.previewImg} />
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
                <div className={styles.group}>
                  <label className={styles.label}>Tên món</label>
                  <input placeholder="Ví dụ: Cà phê sữa" className={styles.input} name="ten" required />
                </div>
                <div className={styles.group}>
                  <label className={styles.label}>Loại món</label>
                  <select defaultValue="active" className={styles.input} name="loaimon">
                    {loaimon.map((item, index) => {
                      return (
                        <option key={item.id_loaimon} value={item.id_loaimon}>{item.tenloaimon}</option>
                      )
                    })}
                  </select>
                </div>
                <div className={styles.group}>
                  <label className={styles.label}>Giá (VND)</label>
                  <input type="number" placeholder="ví dụ: 45000" className={styles.input} name="gia" required />
                </div>
                <div className={styles.group}>
                  <label className={styles.label}>Trạng thái</label>
                  <select defaultValue="active" className={styles.input} name="trangthai">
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
