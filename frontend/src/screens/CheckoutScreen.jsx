import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import Message from "../components/Message";
import CheckoutSteps from "../components/CheckoutSteps";
import useDocumentTitle from "../hooks/useDocumentTitle";
import { clearCart, saveShippingAddress } from "../slices/cartSlice";
import { showToast } from "../slices/uiSlice";
import { calcShipping, faNumber, formatPrice, getErrorMessage, toEnDigits } from "../utils/format";

// مراحل تسویه: ۱) آدرس تحویل  ۲) روش پرداخت و ثبت سفارش
const STEP_ADDRESS = 1;
const STEP_PAYMENT = 2;

function CheckoutScreen() {
  useDocumentTitle("تسویه‌حساب");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { cartItems, shippingAddress } = useSelector((state) => state.cart);
  const { userInfo } = useSelector((state) => state.auth);

  // اگر قبلاً آدرس ثبت شده باشد، مستقیم به مرحله‌ی روش پرداخت می‌رود
  const [step, setStep] = useState(shippingAddress.address ? STEP_PAYMENT : STEP_ADDRESS);

  const [fullName, setFullName] = useState(shippingAddress.fullName || `${userInfo.firstName} ${userInfo.lastName}`);
  const [phone, setPhone] = useState(shippingAddress.phone || userInfo.phone || "");
  const [city, setCity] = useState(shippingAddress.city || "");
  const [postalCode, setPostalCode] = useState(shippingAddress.postalCode || "");
  const [address, setAddress] = useState(shippingAddress.address || "");
  const [paymentMethod, setPaymentMethod] = useState("online");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const itemsPrice = cartItems.reduce((acc, i) => acc + i.price * i.qty, 0);
  const shipping = calcShipping(itemsPrice);

  // مرحله ۱: بررسی و ذخیره‌ی آدرس، سپس رفتن به انتخاب روش پرداخت
  const addressHandler = (e) => {
    e.preventDefault();
    setError("");

    if (!/^09\d{9}$/.test(phone)) {
      setError("شماره تلفن گیرنده باید به شکل 09123456789 باشد");
      return;
    }
    if (!/^\d{10}$/.test(postalCode)) {
      setError("کد پستی باید ۱۰ رقم باشد");
      return;
    }
    if (address.trim().length < 8) {
      setError("آدرس را کامل‌تر وارد کنید");
      return;
    }

    dispatch(saveShippingAddress({ fullName, phone, city, postalCode, address }));
    setStep(STEP_PAYMENT);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // مرحله ۲: ثبت سفارش (قیمت و موجودی را سرور بررسی می‌کند)
  const submitHandler = async (e) => {
    e.preventDefault();
    setError("");

    setLoading(true);
    try {
      const { data } = await axios.post("/api/orders", {
        orderItems: cartItems.map((i) => ({ _id: i._id, qty: i.qty })),
        shippingAddress,
        paymentMethod,
      });
      dispatch(clearCart());
      dispatch(showToast({ type: "success", message: "سفارش شما ثبت شد" }));
      navigate(`/order/${data._id}`);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <Message>
        سبد خرید شما خالی است. <Link to="/products">بازگشت به فروشگاه</Link>
      </Message>
    );
  }

  return (
    <>
      <h1 className="h3 mb-3">تسویه‌حساب</h1>
      <CheckoutSteps current={loading ? 4 : step + 1} />

      <form onSubmit={step === STEP_ADDRESS ? addressHandler : submitHandler}>
        <div className="row g-4">
          <div className="col-lg-8">
            {step === STEP_ADDRESS ? (
              <section className="detail-section neu-raised mt-0">
                <h2 className="h5 mb-3">آدرس تحویل</h2>
                <div className="row">
                  <div className="col-md-6 form-group">
                    <label htmlFor="fullName" className="neu-label">
                      نام و نام خانوادگی گیرنده
                    </label>
                    <input
                      id="fullName"
                      className="neu-input"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                  </div>
                  <div className="col-md-6 form-group">
                    <label htmlFor="phone" className="neu-label">
                      شماره تلفن گیرنده
                    </label>
                    <input
                      id="phone"
                      type="tel"
                      dir="ltr"
                      className="neu-input"
                      placeholder="09123456789"
                      required
                      value={phone}
                      onChange={(e) => setPhone(toEnDigits(e.target.value))}
                    />
                  </div>
                  <div className="col-md-6 form-group">
                    <label htmlFor="city" className="neu-label">
                      شهر
                    </label>
                    <input
                      id="city"
                      className="neu-input"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                    />
                  </div>
                  <div className="col-md-6 form-group">
                    <label htmlFor="postalCode" className="neu-label">
                      کد پستی
                    </label>
                    <input
                      id="postalCode"
                      dir="ltr"
                      inputMode="numeric"
                      className="neu-input"
                      placeholder="1234567890"
                      required
                      value={postalCode}
                      onChange={(e) => setPostalCode(toEnDigits(e.target.value))}
                    />
                  </div>
                </div>
                <div className="form-group mb-0">
                  <label htmlFor="address" className="neu-label">
                    آدرس کامل
                  </label>
                  <textarea
                    id="address"
                    rows="3"
                    className="neu-input"
                    placeholder="استان، خیابان، کوچه، پلاک، واحد"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </div>
              </section>
            ) : (
              <>
                <section className="detail-section neu-raised mt-0">
                  <div className="section-head">
                    <h2 className="h5 m-0">آدرس تحویل</h2>
                    <button type="button" className="neu-btn" onClick={() => setStep(STEP_ADDRESS)}>
                      ویرایش آدرس
                    </button>
                  </div>
                  <p className="mb-1">
                    <strong>گیرنده:</strong> {shippingAddress.fullName} - {shippingAddress.phone}
                  </p>
                  <p className="mb-1">
                    <strong>آدرس:</strong> {shippingAddress.city}، {shippingAddress.address}
                  </p>
                  <p className="mb-0">
                    <strong>کد پستی:</strong> {shippingAddress.postalCode}
                  </p>
                </section>

                <section className="detail-section neu-raised">
                  <h2 className="h5 mb-3">روش پرداخت</h2>
                  <label className={`pay-option neu-inset ${paymentMethod === "online" ? "on" : ""}`}>
                    <input type="radio" name="payment" checked={paymentMethod === "online"} onChange={() => setPaymentMethod("online")} />
                    <span>
                      <strong>پرداخت آنلاین</strong>
                      <small className="d-block muted-text">پرداخت از طریق درگاه (در این پروژه به‌صورت شبیه‌سازی‌شده)</small>
                    </span>
                  </label>
                  <label className={`pay-option neu-inset ${paymentMethod === "cod" ? "on" : ""}`}>
                    <input type="radio" name="payment" checked={paymentMethod === "cod"} onChange={() => setPaymentMethod("cod")} />
                    <span>
                      <strong>پرداخت در محل</strong>
                      <small className="d-block muted-text">مبلغ هنگام تحویل کالا پرداخت می‌شود</small>
                    </span>
                  </label>
                </section>
              </>
            )}
          </div>

          <div className="col-lg-4">
            <div className="summary-box neu-raised">
              <h2 className="h5">خلاصه سفارش</h2>
              {cartItems.map((i) => (
                <div key={i._id} className="summary-line">
                  <span>
                    {i.name} <small>× {faNumber(i.qty)}</small>
                  </span>
                  <strong>{formatPrice(i.price * i.qty)}</strong>
                </div>
              ))}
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

              {error && (
                <div className="mt-3">
                  <Message variant="danger">{error}</Message>
                </div>
              )}

              <button type="submit" className="neu-btn neu-btn-primary w-100 mt-3" disabled={loading}>
                {loading ? "در حال ثبت سفارش..." : step === STEP_ADDRESS ? "ادامه به روش پرداخت" : "ثبت سفارش"}
              </button>
              <Link to="/cart" className="neu-btn w-100 mt-2">
                بازگشت به سبد خرید
              </Link>
            </div>
          </div>
        </div>
      </form>
    </>
  );
}

export default CheckoutScreen;
