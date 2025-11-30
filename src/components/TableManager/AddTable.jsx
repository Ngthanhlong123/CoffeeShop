import FormTable from "./FormTable/FormTable";
import { SUPABASE_URL, SUPABASE_HEADERS } from "../../config/supabaseConfig";

const AddTable = ({ onSave, onClose }) => {

    const handleSave = (e) => {

        e.preventDefault(); //chặn reload
        const fd = new FormData(e.currentTarget);

        const payLoad = {
            soban: parseInt(fd.get("soban")),
            trangthai: fd.get("trangthai"),
            loaiban: fd.get("loaiban"),
        };

        fetch(`${SUPABASE_URL}/rest/v1/ban`, {
            method: "POST",
            headers: {
                ...SUPABASE_HEADERS,
                "Prefer": "return=representation",
            },
            body: JSON.stringify(payLoad),
        })
            .then(async (res) => {
                if (!res.ok) {
                    let err;
                    try {
                        err = await res.json();
                    }
                    catch { }
                    if (res.status === 409 || err?.code === "23505") {
                        throw new Error("DUPLICATE_SOBAN");
                    }
                    //Các lỗi khác
                    throw new Error(err?.message || `HTTP ${res.status}`);
                }
                return res.json();
            })
            .then(() => {
                onSave?.();
                onClose?.();
                alert("Thêm bàn thành công");
            })
            .catch((e) => {
                if (e.message === "DUPLICATE_SOBAN") {
                    alert(`Số bàn ${payLoad.soban} đã tồn tại.`);
                    return;
                };
                console.log("Fetch lỗi:", e);
            });
    }

    return (
        <FormTable
            mode="add"
            handleSave={handleSave}
            onClose={() => onClose?.()}
        />
    );
}

export default AddTable;