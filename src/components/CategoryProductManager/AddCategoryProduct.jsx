import React, { useState } from "react";
import { SUPABASE_URL, SUPABASE_HEADERS } from "../../config/supabaseConfig";
import FormCategoryProduct from "./FormCategoryProduct/FormCategoryProduct";

const AddCategoryProduct = ({onClose, onSave}) => {
  const [data, setData] = useState({
    tenloaimon: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = (e) => {
    e.preventDefault(); //chặn reload

    fetch(`${SUPABASE_URL}/rest/v1/loaimon`, {
      method: "POST",
      headers: SUPABASE_HEADERS,
      body: JSON.stringify(data),
    })
      .then((res) => {
        console.log("POST ok?", res.ok, "status:", res.status);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
      })
      .then(() => {
        onSave?.();
        onClose?.();
        alert("Thêm loại món thành công");
      })
      .catch((e) => console.log("Fetch lỗi: ", e));
  }

  return(
    <FormCategoryProduct 
      mode={"add"}
      handleChange={handleChange}
      data={data}
      handleSave={handleSave}
      onClose={() => onClose?.()}
    />
  );
};

export default AddCategoryProduct;