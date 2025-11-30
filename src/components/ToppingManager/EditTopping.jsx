import FormTopping from "./FormTopping/FormTopping";
import { SUPABASE_URL } from "../../config/supabaseConfig";
import { SUPABASE_HEADERS } from "../../config/supabaseConfig";
import { useEffect, useState } from "react";

const EditTopping = ({ id, onClose, onSave }) => {
    const [toppingData, setToppingData] = useState({
        tentopping: "",
        giatang: "",
        trangthai: ""
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setToppingData((prev) => ({ ...prev, [name]: value }));
    }

    useEffect(() => {
        fetch(`${SUPABASE_URL}/rest/v1/topping?id_topping=eq.${id}`, {
            headers: {
                ...SUPABASE_HEADERS, 
                Accept: "application/vnd.pgrst.object+json",
            },
        })
        .then(res => res.json())
        .then(data => setToppingData({
            tentopping: data.tentopping,
            giatang: data.giatang,
            trangthai: data.trangthai
        }))
    }, [id]);

    console.log(toppingData);

    const handleSave = (e) => {
        e.preventDefault(); //chặn reload
        const payLoad = {
            tentopping: toppingData.tentopping,
            giatang: parseInt(toppingData.giatang),
            trangthai: toppingData.trangthai
        }

        fetch(`${SUPABASE_URL}/rest/v1/topping?id_topping=eq.${id}`, {
            method: "PATCH",
            headers: SUPABASE_HEADERS,
            body: JSON.stringify(payLoad),
        })
        .then(res => {
            if(!res.ok) throw new Error(`HTTP ${res.status}`);
        })
        .then(() => {
            onSave?.();
            onClose?.();
            alert("Cập nhật topping thành công");
        })
        .catch((e) => console.log("Fetch lỗi: ", e));
    }
    return (
        <FormTopping
            mode={"edit"}
            data={toppingData}
            onClose={() => onClose?.()}
            handleSave={handleSave}
            handleChange={handleChange}
        />
    );
}

export default EditTopping;