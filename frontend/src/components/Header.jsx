import { useCallback, useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { logout } from "../slices/authSlice";
import { resetCart } from "../slices/cartSlice";
import { openCart } from "../slices/uiSlice";
import { faNumber } from "../utils/format";
import { CartIcon, HeartIcon, MenuIcon, SearchIcon, UserIcon } from "./Icons";
import Logo from "./Logo";
import MobileMenu from "./MobileMenu";
import MobileSearch from "./MobileSearch";

function Header() {
  const [keyword, setKeyword] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false); // منوی کشویی دسته‌بندی‌ها (موبایل)
  const [searchOpen, setSearchOpen] = useState(false); // نوار جستجوی بازشو (موبایل)
  const [categories, setCategories] = useState([]);
  const menuRef = useRef(null);

  const { cartItems } = useSelector((state) => state.cart);
  const { userInfo } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const cartCount = cartItems.reduce((acc, item) => acc + item.qty, 0);
  const wishCount = userInfo?.wishlist?.length || 0;

  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  const closeSearch = useCallback(() => setSearchOpen(false), []);

  // دسته‌بندی‌ها برای منوی زیر هدر (دسکتاپ) و منوی کشویی موبایل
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

  // با عوض شدن صفحه، منوی موبایل و جستجوی موبایل بسته شوند
  useEffect(() => {
    setDrawerOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.search]);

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
    <>
      <header className="site-header neu-raised">
        <div className="header-inner">
          {/* دکمه‌های مخصوص موبایل با کلاس mobile-only در دسکتاپ پنهان می‌شوند */}
          <button
            type="button"
            className="neu-btn icon-btn mobile-only nav-menu"
            onClick={() => {
              setMenuOpen(false);
              setDrawerOpen(true);
            }}
            aria-label="باز کردن منوی دسته‌بندی‌ها"
            aria-haspopup="dialog"
            aria-expanded={drawerOpen}
          >
            <MenuIcon />
          </button>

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
            <Link to="/wishlist" className="neu-btn icon-btn nav-wishlist" aria-label="علاقه‌مندی‌ها">
              <HeartIcon />
              {wishCount > 0 && <span className="cart-badge">{faNumber(wishCount)}</span>}
            </Link>

            <button
              type="button"
              className="neu-btn icon-btn nav-cart"
              onClick={() => dispatch(openCart())}
              aria-label="سبد خرید"
            >
              <CartIcon />
              {cartCount > 0 && <span className="cart-badge">{faNumber(cartCount)}</span>}
            </button>

            {userInfo ? (
              <div className="user-menu nav-user" ref={menuRef}>
                <button
                  type="button"
                  className="neu-btn"
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  aria-label="حساب کاربری"
                  onClick={() => setMenuOpen((v) => !v)}
                >
                  <UserIcon />
                  <span className="nav-label">{userInfo.firstName}</span>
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
              <Link to="/login" className="neu-btn neu-btn-primary nav-user">
                <UserIcon className="mobile-only" />
                <span className="nav-label">ورود / ثبت‌نام</span>
              </Link>
            )}

            <button
              type="button"
              className="neu-btn icon-btn mobile-only nav-search"
              onClick={() => setSearchOpen(true)}
              aria-label="جستجو"
              aria-haspopup="dialog"
              aria-expanded={searchOpen}
            >
              <SearchIcon />
            </button>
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

      <MobileMenu open={drawerOpen} onClose={closeDrawer} categories={categories} />
      <MobileSearch open={searchOpen} onClose={closeSearch} />
    </>
  );
}

export default Header;
