import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

// فقط مدیران؛ بقیه به صفحه ورود یا صفحه اصلی می‌روند (سرور هم دسترسی را بررسی می‌کند)
function AdminRoute() {
  const { userInfo } = useSelector((state) => state.auth);
  const location = useLocation();

  if (!userInfo) return <Navigate to={`/login?redirect=${location.pathname}`} replace />;
  return userInfo.isAdmin ? <Outlet /> : <Navigate to="/" replace />;
}

export default AdminRoute;
