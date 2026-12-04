import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { hideToast } from "../slices/uiSlice";

// پیام کوتاهی که پایین صفحه نشان داده می‌شود و خودش محو می‌شود
function Toast() {
  const toast = useSelector((state) => state.ui.toast);
  const dispatch = useDispatch();

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => dispatch(hideToast()), 3500);
    return () => clearTimeout(timer);
  }, [toast, dispatch]);

  return (
    <div className="toast-region" aria-live="polite">
      {toast && <div className={`toast-box neu-raised ${toast.type}`}>{toast.message}</div>}
    </div>
  );
}

export default Toast;
