import { useEffect, useRef } from "react";
import { Link, NavLink } from "react-router-dom";
import { ChevronLeftIcon, CloseIcon } from "./Icons";

// منوی کشویی موبایل (از سمت راست باز می‌شود) با دسته‌بندی‌ها؛
// ظاهر و انیمیشن آن از کلاس‌های کشوی سبد خرید (drawer) گرفته شده است
function MobileMenu({ open, onClose, categories = [] }) {
  const closeRef = useRef(null);

  // وقتی باز است: قفل اسکرول صفحه، بستن با Esc و فوکوس روی دکمه بستن
  useEffect(() => {
    if (!open) return undefined;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <>
      <div className={`drawer-overlay ${open ? "open" : ""}`} onClick={onClose} />
      <aside
        className={`cart-drawer mobile-menu ${open ? "open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="دسته‌بندی‌ها"
      >
        <div className="drawer-head">
          <h2 className="h5 m-0">دسته‌بندی‌ها</h2>
          <button
            type="button"
            ref={closeRef}
            className="neu-btn icon-btn"
            onClick={onClose}
            aria-label="بستن منو"
          >
            <CloseIcon />
          </button>
        </div>

        <nav className="drawer-body mobile-menu-body" aria-label="دسته‌بندی‌ها">
          <NavLink to="/products" end onClick={onClose}>
            همه محصولات
            <ChevronLeftIcon width={16} height={16} />
          </NavLink>
          {categories.map((c) => (
            <Link key={c} to={`/products?category=${encodeURIComponent(c)}`} onClick={onClose}>
              {c}
              <ChevronLeftIcon width={16} height={16} />
            </Link>
          ))}
          <Link to="/products?onSale=true" className="sale-link" onClick={onClose}>
            تخفیف‌های ویژه
            <ChevronLeftIcon width={16} height={16} />
          </Link>
        </nav>
      </aside>
    </>
  );
}

export default MobileMenu;
