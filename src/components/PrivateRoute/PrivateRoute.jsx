import { supabase } from "../../config/supabaseConfig";
import { Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { Loading, Dimmer } from "../Loading/Loading";

export default function PrivateRoute({ children }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    // Kiểm tra phiên đăng nhập qua Supabase
    supabase.auth.getUser().then(({ data, error }) => {
      if (error) console.error("Lỗi kiểm tra phiên:", error);
      setUser(data?.user || null);
      setChecking(false);
    });
  }, []);

  if (checking) {
    return <Loading show={true} />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Dimmer show={false}>{children}</Dimmer>;
}
