import { useEffect, useState } from "react";
import FormTable from "./FormTable/FormTable";
import { SUPABASE_HEADERS, SUPABASE_URL } from "../../config/supabaseConfig";
import { Form } from "react-router-dom";

const DeleteTable = ({ id, onSave, onClose }) => {

    const [data, setData] = useState({
        soban: "",
        loaiban: "",
        trangthai: "",
    })

    useEffect(() => {
        fetch(`${SUPABASE_URL}/rest/v1/ban?id_ban=eq.${id}`, {
            headers: {
                ...SUPABASE_HEADERS,
                Accept: "application/vnd.pgrst.object+json",
            }
        })
            .then(res => res.json())
            .then(obj => setData({
                soban: obj.soban,
                loaiban: obj.loaiban,
                trangthai: obj.trangthai,
            }))
    }, [id])

    const handleDelete = (e) => {
        e.preventDefault();

        fetch(`${SUPABASE_URL}/rest/v1/ban?id_ban=eq.${id}`, {
            method: "DELETE",
            headers: SUPABASE_HEADERS,
        })
            .then(res => {
                if (!res.ok) throw new Error("Xoá topping thất bại");
                onSave?.();
                onClose?.();
                alert(`Xóa bàn số ${data.soban} thành công`)
            })
    }

    return (
        <FormTable
            mode={"delete"}
            onClose={() => onClose?.()}
            data={data}
            handleSave={handleDelete}
        />
    );
}

export default DeleteTable;