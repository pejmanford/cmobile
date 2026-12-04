import { useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { addToCart, removeFromCart } from "../slices/cartSlice";
import { closeCart } from "../slices/uiSlice";
import { formatPrice, faNumber, FREE_SHIPPING_THRESHOLD } from "../utils/format";
import PriceTag from "./PriceTag";
import { CloseIcon, MinusIcon, PlusIcon, TrashIcon } from "./Icons";

// پنل کشویی سبد خرید که از سمت راست باز می‌شود
function CartDrawer() {
  const dispatch = useDispatch();
  const location = useLocation();
  const closeRef = useRef(null);
  const { cartOpen } = useSelector((state) => state.ui);
  const { cartItems } = useSelector((state) => state.cart);

  const itemsCount = cartItems.reduce((acc, i) => acc + i.qty, 0);
  const itemsPrice = cartItems.reduce((acc, i) => acc + i.price * i.qty, 0);
  const remaining = FREE_SHIPPING_THRESHOLD - itemsPrice;
  const progress = Math.min(100, (itemsPrice / FREE_SHIPPING_THRESHOLD) * 100);

  // با عوض شدن صفحه، پنل بسته شود
  useEffect(() => {
    dispatch(closeCart());
  }, [location.pathname, dispatch]);

  // وقتی باز است: قفل اسکرول صفحه، بستن با Esc و فوکوس روی دکمه بستن
  useEffect(() => {
    if (!cartOpen) return undefined;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") dispatch(closeCart());
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [cartOpen, dispatch]);

  const setQty = (item, qty) => {
    if (qty < 1 || qty > item.countInStock) return;
    dispatch(addToCart({ ...item, qty }));
  };

  return (
    <>
      <div className={`drawer-overlay ${cartOpen ? "open" : ""}`} onClick={() => dispatch(closeCart())} />
      <aside
        className={`cart-drawer ${cartOpen ? "open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="سبد خرید"
      >
        <div className="drawer-head">
          <h2 className="h5 m-0">سبد خرید ({faNumber(itemsCount)})</h2>
          <button
            type="button"
            ref={closeRef}
            className="neu-btn icon-btn"
            onClick={() => dispatch(closeCart())}
            aria-label="بستن سبد خرید"
          >
            <CloseIcon />
          </button>
        </div>

        {cartItems.length === 0 ? (
          <div className="drawer-empty">
            <p>سبد خرید شما خالی است.</p>
            <Link to="/products" className="neu-btn neu-btn-primary">
              مشاهده محصولات
            </Link>
          </div>
        ) : (
          <>
            <div className="drawer-body">
              {cartItems.map((item) => (
                <div key={item._id} className="drawer-item">
                  <img src={item.image} alt="" />
                  <div className="drawer-item-info">
                    <Link to={`/product/${item._id}`} className="drawer-item-name">
                      {item.name}
                    </Link>
                    <PriceTag price={item.originalPrice ?? item.price} finalPrice={item.price} discount={item.discount} />
                    <div className="qty-row">
                      <div className="qty-stepper" role="group" aria-label="تغییر تعداد">
                        <button
                          type="button"
                          className="neu-btn icon-btn"
                          onClick={() => setQty(item, item.qty + 1)}
                          disabled={item.qty >= item.countInStock}
                          aria-label="افزایش تعداد"
                        >
                          <PlusIcon width={16} height={16} />
                        </button>
                        <span className="qty-value">{faNumber(item.qty)}</span>
                        <button
                          type="button"
                          className="neu-btn icon-btn"
                          onClick={() => setQty(item, item.qty - 1)}
                          disabled={item.qty <= 1}
                          aria-label="کاهش تعداد"
                        >
                          <MinusIcon width={16} height={16} />
                        </button>
                      </div>
                      <button
                        type="button"
                        className="neu-btn icon-btn danger-text"
                        onClick={() => dispatch(removeFromCart(item._id))}
                        aria-label={`حذف ${item.name}`}
                      >
                        <TrashIcon width={16} height={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="drawer-foot">
              <div className="shipping-progress">
                {remaining > 0 ? (
                  <small>{formatPrice(remaining)} دیگر تا ارسال رایگان</small>
                ) : (
                  <small className="success-text">ارسال سفارش شما رایگان است</small>
                )}
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${progress}%` }} />
                </div>
              </div>

              <div className="buy-row">
                <span>جمع کالاها:</span>
                <strong>{formatPrice(itemsPrice)}</strong>
              </div>

              <div className="drawer-actions">
                <Link to="/cart" className="neu-btn">
                  مشاهده سبد خرید
                </Link>
                <Link to="/checkout" className="neu-btn neu-btn-primary">
                  تسویه‌حساب
                </Link>
              </div>
            </div>
          </>
        )}
      </aside>
    </>
  );
}

export default CartDrawer;
