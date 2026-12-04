import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

// اگر کاربر وارد نشده باشد به صفحه ورود هدایت می‌شود
function PrivateRoute() {
  const { userInfo } = useSelector((state) => state.auth);
  const location = useLocation();

  return userInfo ? <Outlet /> : <Navigate to={`/login?redirect=${location.pathname}`} replace />;
}

export default PrivateRoute;
