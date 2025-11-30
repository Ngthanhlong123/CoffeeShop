import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { SearchProvider } from "./context/SearchContext";
import PrivateRoute from "./components/PrivateRoute/PrivateRoute";

// Layout + Pages
import AdminLayout from "./layouts/AdminLayout";
import Home from "./pages/ClientPage/Home/Home";
import Login from "./pages/ClientPage/Login/Login";
import Dashboard from "./pages/Dashboard/Dashboard";
import ProductPage from "./pages/ProductPage/ProductPage";
import TablePage from "./pages/TablePage/TablePage";
import StaffPage from "./pages/StaffPage/StaffPage";
import CategoryProduct from "./pages/CategoryProduct/CategoryProduct";
import Topping from "./pages/Topping/Topping";
import OrderPage from "./pages/OrderPage/OrderPage";
import Assignment from "./pages/Assignment/Assignment";
import ResetPassword from "./pages/ResetPassword/ResetPassword";
import CustomerPage from "./pages/CustomerPage/CustomerPage";
import VoucherPage from "./pages/VoucherPage/VoucherPage";
import FeedbackPage from "./pages/ReviewPage/FeedbackPage";
import ChangePointPage from "./pages/ChangepointPage/ChangepointPage";

function App() {
  return (
    <SearchProvider>
      <Router>
        <Routes>
          {/* === Public routes === */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {/* === Protected admin routes === */}
          <Route
            path="/admin"
            element={
              <PrivateRoute>
                <AdminLayout />
              </PrivateRoute>
            }
          >
            <Route index element={<Navigate to="home" replace />} />
            <Route path="home" element={<Dashboard />} />
            <Route path="mon" element={<ProductPage />} />
            <Route path="loaimon" element={<CategoryProduct />} />
            <Route path="topping" element={<Topping />} />
            <Route path="ban" element={<TablePage />} />
            <Route path="nhanvien" element={<StaffPage />} />
            <Route path="calam" element={<Assignment />} />
            <Route path="donhang" element={<OrderPage />} />
            <Route path="khachhang" element={<CustomerPage />} />
            <Route path="khuyenmai" element={<VoucherPage />} />
            <Route path="danhgia" element={<FeedbackPage/>} />
            <Route path="lichsudiem" element={<ChangePointPage/>} />
          </Route>
        </Routes>
      </Router>
    </SearchProvider>
  );
}

export default App;
