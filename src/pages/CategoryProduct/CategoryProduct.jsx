import styles from './CategoryProduct.module.css';
import GlobalStyles from "../../assets/Global.module.css";
import { useEffect, useState } from "react";
import BtnAction from "../../components/BtnAction/BtnAction";
import { Loading, Dimmer } from "../../components/Loading/Loading"
import AddCategoryProduct from '../../components/CategoryProductManager/AddCategoryProduct';
import EditCategoryProduct from '../../components/CategoryProductManager/EditCategoryProduct';
import { SUPABASE_URL, SUPABASE_HEADERS } from "../../config/supabaseConfig";
import { NavLink } from 'react-router-dom';
import ConfirmDelete from '../../components/ConfirmDelete/ConfirmDelete';

const CategoryProduct = () => {
  const [categoryProducts, setCategoryProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadCategoryProducts = async () => {
    setLoading(true);
    return fetch(`${SUPABASE_URL}/rest/v1/loaimon?select=*&order=id_loaimon.asc`, {
      headers: SUPABASE_HEADERS,
    })
      .then((res) => res.json())
      .then((data) => setCategoryProducts(data))
      .catch((e) => console.error("Fetch lỗi: ", e))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadCategoryProducts(); }, []);

  const handleDelete = (id, closeModal) => {
    fetch(`${SUPABASE_URL}/rest/v1/loaimon?id_loaimon=eq.${id}`, {
      headers: SUPABASE_HEADERS,
      method: "DELETE",
    })
      .then(async (res) => {
        if (!res.ok) {
          const err = await res.text();
          console.log("Lỗi xóa món: ", err);
          alert("Không thể xóa vì có dữ liệu liên quan.");
          throw new Error("Xoá loại món thất bại: ", err);
        }
        loadCategoryProducts?.();
        closeModal?.();
        alert("Xoá loại món thành công");
      })
  }



  return (
    <>
      <Dimmer show={loading}>
        <div className={styles.wrapper}>
          <div className={styles.wrapTop}>
            <NavLink
              to={"/admin/mon"}
              className={GlobalStyles.btnAdd}
            >
              <i class="fa-solid fa-arrow-left"></i>
              Quay lại
            </NavLink>

            <div style={{ width: 12 }}></div>

            <BtnAction
              title={"Thêm loại món"}
              icon={"fa-solid fa-clone"}
              className={GlobalStyles.btnAdd}
              modalContent={({ onClose }) => (
                <AddCategoryProduct onClose={onClose} onSave={loadCategoryProducts} />
              )}
            />
          </div>

          <table className={styles.table}>
            <thead>
              <tr>
                <th style={{ width: '20%' }}>ID</th>
                <th style={{ width: '50%' }}>Loại món</th>
                <th style={{ width: '30%' }}>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {!loading && categoryProducts.map((p) => (
                <tr key={p.id_loaimon}>

                  <td>{p.id_loaimon}</td>

                  <td>{p.tenloaimon}</td>

                  <td>
                    <div className={styles.actions}>
                      <BtnAction
                        title={<i class="fa-solid fa-pen"></i>}
                        modalContent={({ onClose }) => (
                          <EditCategoryProduct id={p.id_loaimon} onClose={onClose} onSave={loadCategoryProducts} />
                        )}
                      />
                      <BtnAction
                        title={<i class="fa-solid fa-trash"></i>}
                        modalContent={({ onClose }) => (
                          <ConfirmDelete
                            onCancel={onClose}
                            onConfirm={() => handleDelete(p.id_loaimon, onClose)}
                          />
                        )}
                      />
                    </div>
                  </td>
                </tr>
              ))}

              {!loading && categoryProducts.length === 0 && (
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

export default CategoryProduct;
