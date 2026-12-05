import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { logout } from "../slices/authSlice";
import { resetCart } from "../slices/cartSlice";
import { openCart } from "../slices/uiSlice";
import { faNumber } from "../utils/format";
import { CartIcon, HeartIcon, SearchIcon, UserIcon } from "./Icons";
import Logo from "./Logo";

function Header() {
  const [keyword, setKeyword] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const menuRef = useRef(null);

  const { cartItems } = useSelector((state) => state.cart);
  const { userInfo } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const cartCount = cartItems.reduce((acc, item) => acc + item.qty, 0);
  const wishCount = userInfo?.wishlist?.length || 0;

  // دسته‌بندی‌ها برای منوی زیر هدر
  useEffect(() => {
    axios
      .get("/api/products/filters")
      .then(({ data }) => setCategories(data.categories.map((c) => c.name)))
      .catch(() => {});
  }, []);

  // بستن منوی کاربر با کلیک بیرون یا زدن Esc
  useEffect(() => {
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const searchHandler = (e) => {
    e.preventDefault();
    const value = keyword.trim();
    navigate(value ? `/products?keyword=${encodeURIComponent(value)}` : "/products");
  };

  const logoutHandler = async () => {
    setMenuOpen(false);
    try {
      await axios.post("/api/users/logout");
    } finally {
      dispatch(logout());
      // سبد و آدرس کاربر قبلی پاک می‌شود تا به کاربر بعدی منتقل نشود
      dispatch(resetCart());
      navigate("/login");
    }
  };

  return (
    <header className="site-header neu-raised">
      <div className="header-inner">
        <Link to="/" className="brand">
          <Logo />
        </Link>

        <form className="search-form" onSubmit={searchHandler} role="search">
          <input
            type="search"
            className="neu-input"
            placeholder="جستجوی موبایل، کنسول، لوازم جانبی..."
            aria-label="جستجوی محصول"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
          <button type="submit" className="neu-btn" aria-label="جستجو">
            <SearchIcon />
          </button>
        </form>

        <nav className="header-nav" aria-label="حساب و سبد خرید">
          <Link to="/wishlist" className="neu-btn icon-btn" aria-label="علاقه‌مندی‌ها">
            <HeartIcon />
            {wishCount > 0 && <span className="cart-badge">{faNumber(wishCount)}</span>}
          </Link>

          <button type="button" className="neu-btn icon-btn" onClick={() => dispatch(openCart())} aria-label="سبد خرید">
            <CartIcon />
            {cartCount > 0 && <span className="cart-badge">{faNumber(cartCount)}</span>}
          </button>

          {userInfo ? (
            <div className="user-menu" ref={menuRef}>
              <button
                type="button"
                className="neu-btn"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((v) => !v)}
              >
                <UserIcon />
                {userInfo.firstName}
              </button>
              {menuOpen && (
                <div className="user-dropdown neu-raised" role="menu" onClick={() => setMenuOpen(false)}>
                  <Link to="/profile" role="menuitem">
                    حساب کاربری
                  </Link>
                  <Link to="/orders" role="menuitem">
                    سفارش‌های من
                  </Link>
                  <Link to="/wishlist" role="menuitem">
                    علاقه‌مندی‌ها
                  </Link>
                  {userInfo.isAdmin && (
                    <Link to="/admin" role="menuitem">
                      پنل مدیریت
                    </Link>
                  )}
                  <button type="button" role="menuitem" onClick={logoutHandler}>
                    خروج
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="neu-btn neu-btn-primary">
              ورود / ثبت‌نام
            </Link>
          )}
        </nav>
      </div>

      <nav className="category-nav" aria-label="دسته‌بندی‌ها">
        <NavLink to="/products" end>
          همه محصولات
        </NavLink>
        {categories.map((c) => (
          <Link key={c} to={`/products?category=${encodeURIComponent(c)}`}>
            {c}
          </Link>
        ))}
        <Link to="/products?onSale=true" className="sale-link">
          تخفیف‌های ویژه
        </Link>
      </nav>
    </header>
  );
}

export default Header;
