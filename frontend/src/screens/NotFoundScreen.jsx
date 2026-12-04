import { Link } from "react-router-dom";
import useDocumentTitle from "../hooks/useDocumentTitle";

function NotFoundScreen() {
  useDocumentTitle("صفحه پیدا نشد");

  return (
    <div className="form-card neu-raised text-center">
      <h1 className="h3">صفحه موردنظر پیدا نشد</h1>
      <p className="muted-text">آدرسی که وارد کرده‌اید وجود ندارد یا حذف شده است.</p>
      <Link to="/" className="neu-btn neu-btn-primary">
        بازگشت به صفحه اصلی
      </Link>
    </div>
  );
}

export default NotFoundScreen;
