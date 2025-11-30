import styles from "./Assignment.module.css"
import GlobalStyles from "../../assets/Global.module.css";
import { formatDateTimeVN } from "../../utils/formatDateTime";
import { useEffect, useState } from "react";
import BtnAction from "../../components/BtnAction/BtnAction";
import { Loading, Dimmer } from "../../components/Loading/Loading"
import { SUPABASE_HEADERS, SUPABASE_URL } from "../../config/supabaseConfig";
import { NavLink } from "react-router-dom";
import AssignmentForm from "./AssignmentForm";
import ConfirmDelete from "../../components/ConfirmDelete/ConfirmDelete";

const Assignment = () => {
  const [assignment, setAssignment] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(null);

  const handleEdit = (data) => {
    setSelected(data)
  }

  const loadAssignment = async () => {
    setLoading(true);
    return fetch(`${SUPABASE_URL}/rest/v1/phancong`, {
      headers: SUPABASE_HEADERS,
    })
      .then((res) => res.json())
      .then((data) => setAssignment(data))
      .catch((e) => console.error("Fetch lỗi: ", e))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadAssignment(); }, []);

  const handleDelete = (data, closeModal) => {
    fetch(`${SUPABASE_URL}/rest/v1/phancong?id_nhanvien=eq.${data.id_nhanvien}&id_calam=eq.${data.id_calam}&ngay=eq.${data.ngay}`, {
      method: "DELETE",
      headers: SUPABASE_HEADERS,
    })
      .then(res => {
        if (!res.ok) {
          alert("Xóa lịch thất bại");
          throw new Error("Xoá lịch thất bại");
        }
        loadAssignment?.();
        closeModal?.();
        alert(`Xóa lịch thành công`)
      })
  }

  return (
    <>
      <Dimmer show={loading}>
        <div className={styles.wrapper}>
          <div className={styles.wrapTop}>

            <NavLink
              to={"/admin/nhanvien"}
              className={GlobalStyles.btnAdd}
            >
              <i class="fa-solid fa-arrow-left"></i>
              Quay lại
            </NavLink>

            <div style={{ width: 16 }}></div>

            <BtnAction
              title={"Thêm ca làm"}
              icon={"fa-solid fa-clone"}
              className={GlobalStyles.btnAdd}
              modalContent={({ onClose }) => (
                <AssignmentForm
                  mode={"add"}
                  onClose={onClose}
                  onSuccess={loadAssignment}
                />
              )}
            />
          </div>

          <table className={styles.table}>
            <thead>
              <tr>
                <th >ID_Nhan_Vien</th>
                <th >ID_Ca_Lam</th>
                <th >Ngay_Lam</th>
                <th >Vi_Tri_Lam</th>
                <th >Ngay_Tao_Lich</th>
                <th >Hành động</th>
              </tr>
            </thead>
            <tbody>
              {!loading && assignment.map((p) => (
                <tr key={`${p.id_calam}-${p.id_nhanvien}-${p.ngay}`}>
                  <td style={{ width: 150 }}>{p.id_nhanvien}</td>
                  <td>{p.id_calam}</td>
                  <td>{p.ngay}</td>
                  <td>{p.vai_tro}</td>
                  <td>{formatDateTimeVN(p.created_at)}</td>

                  <td>
                    <div className={styles.actions}>
                      <BtnAction
                        title={<i className="fa-solid fa-pen"></i>}
                        modalContent={({ onClose }) => (
                          <AssignmentForm
                            mode="edit"
                            data={p}
                            onClose={onClose}
                            onSuccess={loadAssignment}
                          />
                        )}
                      />
                      <BtnAction
                        title={<i className="fa-solid fa-trash"></i>}
                        modalContent={({ onClose }) => (
                          <ConfirmDelete
                            onCancel={onClose}
                            onConfirm={() => handleDelete(p, onClose)}
                          />
                        )}
                      />
                    </div>
                  </td>
                </tr>
              ))}

              {!loading && assignment.length === 0 && (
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

export default Assignment;
