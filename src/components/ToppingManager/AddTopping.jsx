import { SUPABASE_URL } from "../../config/supabaseConfig";
import FormTopping from "./FormTopping/FormTopping";
import { SUPABASE_HEADERS } from "../../config/supabaseConfig";
import { useState } from "react";

const AddTopping = ({ onClose, onSave }) => {
    const [toppingData, setToppingData] = useState({
        tentopping: "",
        giatang: "",
        trangthai: "",
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setToppingData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSave = (e) => {
        e.preventDefault(); //chặn reload

        const tentopping = toppingData.tentopping.trim();
        const giatang = parseInt(toppingData.giatang, 10);
        const trangthai = toppingData.trangthai === "true"

        const payLoad = {
            tentopping: tentopping,
            giatang: giatang,
            trangthai: trangthai
        }

        fetch(`${SUPABASE_URL}/rest/v1/topping`, {
            method: "POST",
            headers: SUPABASE_HEADERS,
            body: JSON.stringify(payLoad),
        })
            .then((res) => {
                console.log("POST ok?", res.ok, "status:", res.status);
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
            })
            .then(() => {
                onSave?.();
                onClose?.();
                alert("Thêm topping thành công");
            })
            .catch((e) => console.log("Fetch lỗi: ", e));
    }

    return (
        <FormTopping
            mode={"add"}
            handleChange={handleChange}
            handleSave={handleSave}
            onClose={() => onClose?.()}
            data={toppingData}
        />
    );
}

export default AddTopping;