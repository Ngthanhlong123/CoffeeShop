import FormCategoryProduct from "./FormCategoryProduct/FormCategoryProduct";
import React, { useEffect, useState } from "react";
import { SUPABASE_URL, SUPABASE_HEADERS } from "../../config/supabaseConfig";

const EditCategoryProduct = ({ id, onClose, onSave }) => {
    const [data, setData] = useState({
        tenloaimon: "",
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setData((prev) => ({ ...prev, [name]: value }));
    };

    useEffect(() => {
        fetch(`${SUPABASE_URL}/rest/v1/loaimon?id_loaimon=eq.${id}`, {
            headers: {
                ...SUPABASE_HEADERS,
                Accept: "application/vnd.pgrst.object+json",
            },
        })
            .then(res => res.json())
            .then((obj) => {
                setData({ tenloaimon: obj.tenloaimon })
            })
            .catch(e => console.error("Fetch lỗi: ", e))
    }, [id]);

    const handleSave = (e) => {
        e.preventDefault(); //chặn reload
        fetch(`${SUPABASE_URL}/rest/v1/loaimon?id_loaimon=eq.${id}`, {
            method: "PATCH",
            headers: SUPABASE_HEADERS,
            body: JSON.stringify(data),
        })
        .then(res => {
            if(!res.ok) throw new Error(`HTTP ${res.status}`);
        })
        .then(() => {
            onSave?.();
            onClose?.();
            alert("Cập nhật loại món thành công");
        })
        .catch((e) => console.log("Fetch lỗi: ", e));
    }

    return (
        <FormCategoryProduct
            handleChange={handleChange}
            data={data}
            handleSave={handleSave}
            onClose={() => onClose?.()}
            mode={"edit"}
        />
    );
}

export default EditCategoryProduct;