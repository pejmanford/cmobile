import { NavLink } from "react-router-dom";

function AdminNav() {
  return (
    <nav className="admin-nav neu-raised" aria-label="مدیریت">
      <NavLink to="/admin" end>
        داشبورد
      </NavLink>
      <NavLink to="/admin/products">محصولات</NavLink>
      <NavLink to="/admin/orders">سفارش‌ها</NavLink>
      <NavLink to="/admin/users">کاربران</NavLink>
    </nav>
  );
}

export default AdminNav;
