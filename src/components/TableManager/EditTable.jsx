import { use, useEffect, useState } from "react";
import FormTable from "./FormTable/FormTable";
import { SUPABASE_URL, SUPABASE_HEADERS } from "../../config/supabaseConfig";

const EditTable = ({ id, onClose, onSave }) => {

    const [data, setData] = useState({
        soban: "",
        trangthai: "",
        loaiban: "",
    })

    useEffect(() => {
        // Fetch dữ liệu bàn từ API nếu cần thiết
        fetch(`${SUPABASE_URL}/rest/v1/ban?id_ban=eq.${id}`, {
            headers: {
                ...SUPABASE_HEADERS,
                Accept: "application/vnd.pgrst.object+json",
            },
        })
            .then(res => res.json())
            .then(obj => setData({
                soban: obj.soban,
                trangthai: obj.trangthai,
                loaiban: obj.loaiban,
            }))
            .catch((e) => console.log("Fetch lỗi: ", e));
    }, [id]);

    const handleSave = (e) => {
        e.preventDefault()

        const fd = new FormData(e.currentTarget)
        const payLoad = {
            soban: parseInt(fd.get("soban")),
            loaiban: fd.get("loaiban"),
            trangthai: fd.get("trangthai")
        }

        fetch(`${SUPABASE_URL}/rest/v1/ban?id_ban=eq.${id}`, {
            method: "PATCH",
            headers: SUPABASE_HEADERS,
            body: JSON.stringify(payLoad)
        })
        .then(res => {
            if(!res.ok) throw new Error(`HTTP ${res.status}`);
            onSave?.();
            onClose?.();
            alert("Cập nhật thành công")
        })
        .catch(e => console.log("Fetch lỗi: ", e))
    }


    return (
        <FormTable
            mode="edit"
            onClose={() => onClose?.()}
            handleSave={handleSave}
            data={data}
        />
    );
}

export default EditTable;