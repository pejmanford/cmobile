import { Link } from "react-router-dom";
import Logo from "./Logo";

function Footer() {
  const year = new Date().toLocaleDateString("fa-IR", { year: "numeric" });

  return (
    <footer className="site-footer neu-raised">
      <div className="container">
        <div className="row g-4">
          <div className="col-md-4">
            <Link to="/" className="brand mb-3">
              <Logo stacked />
            </Link>
            <p className="footer-text">
              فروشگاه اینترنتی موبایل، کنسول‌های بازی، دسته و لوازم جانبی گیمینگ با ضمانت اصالت کالا.
            </p>
          </div>
          <div className="col-6 col-md-4">
            <h2 className="h6">دسترسی سریع</h2>
            <ul className="footer-links">
              <li>
                <Link to="/products">همه محصولات</Link>
              </li>
              <li>
                <Link to="/products?onSale=true">تخفیف‌های ویژه</Link>
              </li>
              <li>
                <Link to="/orders">پیگیری سفارش</Link>
              </li>
              <li>
                <Link to="/wishlist">علاقه‌مندی‌ها</Link>
              </li>
            </ul>
          </div>
          <div className="col-6 col-md-4">
            <h2 className="h6">خدمات مشتریان</h2>
            <ul className="footer-links">
              <li>ارسال رایگان برای خرید بالای ۵ میلیون تومان</li>
              <li>ضمانت اصالت و سلامت کالا</li>
              <li>پرداخت آنلاین یا پرداخت در محل</li>
            </ul>
          </div>
        </div>
        <div className="footer-copy">تمام حقوق برای Cmobile محفوظ است © {year}</div>
      </div>
    </footer>
  );
}

export default Footer;
