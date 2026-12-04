import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import Message from "../components/Message";
import PriceTag from "../components/PriceTag";
import { addToCart, removeFromCart } from "../slices/cartSlice";
import useDocumentTitle from "../hooks/useDocumentTitle";
import { calcShipping, formatPrice, faNumber } from "../utils/format";

function CartScreen() {
  useDocumentTitle("سبد خرید");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { cartItems } = useSelector((state) => state.cart);

  const itemsCount = cartItems.reduce((acc, item) => acc + item.qty, 0);
  const itemsPrice = cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);
  const discountTotal = cartItems.reduce(
    (acc, item) => acc + ((item.originalPrice ?? item.price) - item.price) * item.qty,
    0
  );
  const shipping = calcShipping(itemsPrice);

  const updateCartHandler = (item, qty) => {
    dispatch(addToCart({ ...item, qty }));
  };

  return (
    <>
      <h1 className="h3 mb-4">سبد خرید</h1>

      {cartItems.length === 0 ? (
        <Message>
          سبد خرید شما خالی است. <Link to="/products">بازگشت به فروشگاه</Link>
        </Message>
      ) : (
        <div className="row g-4">
          <div className="col-lg-8">
            {cartItems.map((item) => (
              <div key={item._id} className="cart-item neu-raised">
                <img src={item.image} alt={item.name} />

                <div>
                  <Link to={`/product/${item._id}`} className="fw-bold">
                    {item.name}
                  </Link>
                  <div className="mt-1">
                    <PriceTag price={item.originalPrice ?? item.price} finalPrice={item.price} discount={item.discount} />
                  </div>
                </div>

                <div className="cart-item-actions">
                  <select
                    className="neu-select"
                    aria-label={`تعداد ${item.name}`}
                    value={item.qty}
                    onChange={(e) => updateCartHandler(item, Number(e.target.value))}
                  >
                    {[...Array(item.countInStock).keys()].map((x) => (
                      <option key={x + 1} value={x + 1}>
                        {faNumber(x + 1)}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    className="neu-btn danger-text"
                    onClick={() => dispatch(removeFromCart(item._id))}
                  >
                    حذف
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="col-lg-4">
            <div className="summary-box neu-raised">
              <h2 className="h5">خلاصه سفارش</h2>
              <div className="buy-row">
                <span>تعداد کالا:</span>
                <strong>{faNumber(itemsCount)}</strong>
              </div>
              {discountTotal > 0 && (
                <div className="buy-row success-text">
                  <span>سود شما از تخفیف:</span>
                  <strong>{formatPrice(discountTotal)}</strong>
                </div>
              )}
              <div className="buy-row">
                <span>جمع کالاها:</span>
                <strong>{formatPrice(itemsPrice)}</strong>
              </div>
              <div className="buy-row">
                <span>هزینه ارسال:</span>
                <strong>{shipping === 0 ? "رایگان" : formatPrice(shipping)}</strong>
              </div>
              <div className="buy-row total-row">
                <span>مبلغ قابل پرداخت:</span>
                <strong>{formatPrice(itemsPrice + shipping)}</strong>
              </div>
              <button type="button" className="neu-btn neu-btn-primary w-100 mt-3" onClick={() => navigate("/checkout")}>
                ادامه و تسویه‌حساب
              </button>
              <small className="muted-text d-block mt-2">
                مبلغ نهایی هنگام ثبت سفارش توسط سرور و با قیمت و موجودی لحظه‌ای محاسبه می‌شود.
              </small>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default CartScreen;
