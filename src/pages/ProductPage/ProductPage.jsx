import { useEffect, useState, useContext } from "react";
import { formatMoney } from "../../utils/formatMoney";
import styles from "./ProductPage.module.css";
import GlobalStyles from "../../assets/Global.module.css";
import BtnAction from "../../components/BtnAction/BtnAction";
import AddMon from "../../components/ProductManager/AddMon/addMon";
import EditMon from "../../components/ProductManager/EditMon/EditMon";
import { Loading, Dimmer } from "../../components/Loading/Loading"
import { SUPABASE_URL, SUPABASE_HEADERS } from "../../config/supabaseConfig";
import { SearchContext } from "../../context/SearchContext";
import { NavLink } from "react-router-dom";
import Select from "react-select";
import ConfirmDelete from "../../components/ConfirmDelete/ConfirmDelete";

const ProductPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState("");
  const { searchValue } = useContext(SearchContext);

  const statusOptions = [
    {
      value: "",
      label: (
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <i className="fa-solid fa-boxes-stacked"></i>
          <span>Tất cả</span>
        </div>
      ),
    },
    {
      value: "true",
      label: (
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <i className="fa-solid fa-circle-check" style={{ color: "#16a34a" }}></i>
          <span>Đang bán</span>
        </div>
      ),
    },
    {
      value: "false",
      label: (
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <i className="fa-solid fa-circle-xmark" style={{ color: "#dc2626" }}></i>
          <span>Ngừng bán</span>
        </div>
      ),
    },
  ];

  const loadProducts = async () => {
    setLoading(true);
    return fetch(`${SUPABASE_URL}/rest/v1/mon?select=*&order=id_mon.asc`, {
      headers: SUPABASE_HEADERS,
    })
      .then((res) => res.json())
      .then((data) => setProducts(data))
      .catch((e) => console.error("Fetch lỗi: ", e))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadProducts(); }, []);

  const handleDelete = (id, closeModal) => {
    setLoading(true);
    fetch(`${SUPABASE_URL}/rest/v1/mon?id_mon=eq.${id}`, {
      method: "DELETE",
      headers: SUPABASE_HEADERS,
    })
      .then(async (res) => {
        if (!res.ok) {
          const err = await res.text();
          console.log("Lỗi xóa món: ", err);
          alert("Không thể xóa vì có dữ liệu liên quan.");
          throw new Error(err);
        }
        return true;

      })
      .then(() => {
        loadProducts?.();
        closeModal?.();
        alert("Xóa thành công");
      })
      .catch(e => console.log("Fetch lỗi: ", e))
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <>
      <Dimmer show={loading}>
        <div className={styles.wrapper}>
          <div className={styles.wrapTop}>
            <div style={{ display: 'flex' }}>
              <BtnAction
                title={"Thêm món"}
                icon={"fa-solid fa-clone"}
                className={GlobalStyles.btnAdd}
                modalContent={({ onClose }) => (
                  <AddMon onSave={loadProducts} onClose={onClose} />
                )}
              />

              <div style={{ width: 16 }}></div>

              <NavLink
                to="/admin/loaimon"
                className={GlobalStyles.btnAdd}
              >
                <i className="fa-solid fa-layer-group"></i>
                Quản lý loại món
              </NavLink>

              <div style={{ width: 16 }}></div>

              <NavLink
                to="/admin/topping"
                className={GlobalStyles.btnAdd}
              >
                <i className="fa-solid fa-cubes-stacked"></i>
                Quản lý toppings
              </NavLink>
            </div>

            <div style={{ width: 220 }}>
              <Select
                options={statusOptions}
                value={statusOptions.find((op) => op.value === filterStatus)}
                onChange={(op) => setFilterStatus(op.value)}
                placeholder="Lọc trạng thái..."
              />
            </div>
          </div>

          <table className={styles.table}>
            <thead>
              <tr>
                <th>ID</th>
                <th>Hình ảnh</th>
                <th>Tên món</th>
                <th>Giá (VNĐ)</th>
                <th>Trạng thái</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {!loading &&
                products
                  .filter((p) => {
                    const term = searchValue.toLowerCase().trim();
                    const matchSearch =
                      !term ||
                      p.tenmon.toLowerCase().includes(term) ||
                      p.id_mon.toString().includes(term);

                    const matchStatus =
                      !filterStatus ||
                      (filterStatus === "true" && p.trangthai === true) ||
                      (filterStatus === "false" && p.trangthai === false);

                    return matchSearch && matchStatus
                  })
                  .map((p) => (
                    <tr key={p.id_mon}>
                      <td>{p.id_mon}</td>
                      <td>
                        <img
                          src={(p.HinhAnh || "").trim()}
                          alt={p.tenmon}
                          className={styles.thumb}
                          onError={(e) => (e.currentTarget.src = "/no-image.png")}
                        />
                      </td>
                      <td>{p.tenmon}</td>
                      <td>{formatMoney(p.gia)}</td>
                      <td>
                        <span className={p.trangthai ? styles.active : styles.inactive}>
                          {p.trangthai ? "Đang bán" : "Ngưng bán"}
                        </span>
                      </td>
                      <td>
                        <div className={styles.actions}>
                          <BtnAction
                            title={<i className="fa-solid fa-pen"></i>}
                            modalContent={({ onClose }) => (
                              <EditMon id={p.id_mon} onSave={loadProducts} onClose={onClose} />
                            )}
                          />
                          <BtnAction
                            title={<i className="fa-solid fa-trash"></i>}
                            modalContent={({ onClose }) => (
                              <ConfirmDelete
                                onCancel={onClose}
                                onConfirm={() => handleDelete(p.id_mon, onClose)}
                              />
                            )}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}

              {/*Khi filter không có kq nào*/}
              {!loading &&
                products.length > 0 &&
                products.filter((p) => {
                  if (!searchValue) return true;
                  const term = searchValue.toLowerCase().trim();
                  return (
                    p.tenmon.toLowerCase().includes(term) ||
                    p.id_mon.toString().includes(term)
                  );
                }).length === 0 && (
                  <tr>
                    <td colSpan={6} className={GlobalStyles.emptyRow}>
                      <div style={{ height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <i className="fa-solid fa-box-open"></i>
                        Không có dữ liệu
                      </div>
                    </td>
                  </tr>
                )}

              {!loading && products.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", padding: 16 }}>
                    Không có dữ liệu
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

export default ProductPage;
