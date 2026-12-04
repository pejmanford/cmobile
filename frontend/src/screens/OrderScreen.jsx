import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import Loader from "../components/Loader";
import Message from "../components/Message";
import useDocumentTitle from "../hooks/useDocumentTitle";
import { showToast } from "../slices/uiSlice";
import {
  ORDER_STATUS,
  PAYMENT_METHODS,
  faNumber,
  formatDateTime,
  formatPrice,
  getErrorMessage,
} from "../utils/format";

function OrderScreen() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { userInfo } = useSelector((state) => state.auth);

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useDocumentTitle(order ? `سفارش ${order._id.slice(-8).toUpperCase()}` : "سفارش");

  useEffect(() => {
    let ignore = false;

    const fetchOrder = async () => {
      try {
        const { data } = await axios.get(`/api/orders/${id}`);
        if (!ignore) setOrder(data);
      } catch (err) {
        if (!ignore) setError(getErrorMessage(err));
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    fetchOrder();
    return () => {
      ignore = true;
    };
  }, [id]);

  // اجرای عملیات روی سفارش (پرداخت، تحویل، لغو) و سپس دریافت دوباره سفارش
  const runAction = async (action, successMessage) => {
    setBusy(true);
    try {
      await axios.put(`/api/orders/${id}/${action}`);
      const { data } = await axios.get(`/api/orders/${id}`);
      setOrder(data);
      dispatch(showToast({ type: "success", message: successMessage }));
    } catch (err) {
      dispatch(showToast({ type: "danger", message: getErrorMessage(err) }));
    } finally {
      setBusy(false);
    }
  };

  const payHandler = () => {
    // پرداخت شبیه‌سازی‌شده؛ بعداً می‌توان به درگاه واقعی وصل کرد
    if (window.confirm("این پرداخت شبیه‌سازی‌شده است و مبلغی کم نمی‌شود. پرداخت انجام شود؟")) {
      runAction("pay", "پرداخت با موفقیت انجام شد");
    }
  };

  const cancelHandler = () => {
    if (window.confirm("سفارش لغو شود؟ این کار قابل بازگشت نیست.")) {
      runAction("cancel", "سفارش لغو شد");
    }
  };

  if (loading) return <Loader />;
  if (error) return <Message variant="danger">{error}</Message>;

  const status = ORDER_STATUS[order.status];
  const isAdmin = userInfo?.isAdmin;
  const canPayOnline = order.paymentMethod === "online" && !order.isPaid && !order.isCancelled;
  const canCancel = !order.isCancelled && !order.isDelivered && (isAdmin || !order.isPaid);

  const steps = [
    { label: "ثبت سفارش", done: true, date: order.createdAt },
    { label: "پرداخت", done: order.isPaid, date: order.paidAt, note: order.paymentMethod === "cod" ? "هنگام تحویل" : "" },
    { label: "تحویل", done: order.isDelivered, date: order.deliveredAt },
  ];

  return (
    <>
      <div className="d-flex flex-wrap align-items-center gap-3 mb-4">
        {/* مدیر از لیست سفارش‌ها آمده و مشتری از «سفارش‌های من» */}
        <Link to={isAdmin ? "/admin/orders" : "/orders"} className="neu-btn">
          بازگشت
        </Link>
        <h1 className="h3 m-0">سفارش {order._id.slice(-8).toUpperCase()}</h1>
        <span className={`status-badge ${status.tone}`}>{status.label}</span>
      </div>

      {order.isCancelled ? (
        <div className="mb-4">
          <Message variant="danger">این سفارش در تاریخ {formatDateTime(order.cancelledAt)} لغو شده است.</Message>
        </div>
      ) : (
        <ol className="stepper neu-raised">
          {steps.map((s) => (
            <li key={s.label} className={s.done ? "done" : ""}>
              <span className="step-dot">{s.done ? "✓" : ""}</span>
              <strong>{s.label}</strong>
              <small>{s.done && s.date ? formatDateTime(s.date) : s.note || "در انتظار"}</small>
            </li>
          ))}
        </ol>
      )}

      <div className="row g-4 mt-1">
        <div className="col-lg-8">
          <section className="detail-section neu-raised mt-0">
            <h2 className="h5 mb-3">اطلاعات تحویل</h2>
            <p className="mb-1">
              <strong>گیرنده:</strong> {order.shippingAddress.fullName} - {order.shippingAddress.phone}
            </p>
            <p className="mb-1">
              <strong>آدرس:</strong> {order.shippingAddress.city}، {order.shippingAddress.address}
            </p>
            <p className="mb-1">
              <strong>کد پستی:</strong> {order.shippingAddress.postalCode}
            </p>
            {isAdmin && order.user && (
              <p className="mb-0">
                <strong>سفارش‌دهنده:</strong> {order.user.firstName} {order.user.lastName} ({order.user.email})
              </p>
            )}
          </section>

          <section className="detail-section neu-raised">
            <h2 className="h5 mb-3">پرداخت</h2>
            <p className="mb-1">
              <strong>روش:</strong> {PAYMENT_METHODS[order.paymentMethod]}
            </p>
            {order.isPaid ? (
              <Message variant="success">
                پرداخت شده در {formatDateTime(order.paidAt)}
                {order.paymentResult?.id && <> (کد پیگیری: {order.paymentResult.id})</>}
              </Message>
            ) : (
              !order.isCancelled && (
                <Message variant="warning">
                  {order.paymentMethod === "cod" ? "پرداخت هنگام تحویل کالا انجام می‌شود." : "پرداخت این سفارش هنوز انجام نشده است."}
                </Message>
              )
            )}
          </section>

          <section className="detail-section neu-raised">
            <h2 className="h5 mb-3">کالاهای سفارش</h2>
            {order.orderItems.map((item) => (
              <div key={item._id} className="order-line">
                <img src={item.image} alt="" />
                <Link to={`/product/${item.product}`}>{item.name}</Link>
                <span>
                  {faNumber(item.qty)} × {formatPrice(item.price)}
                </span>
                <strong>{formatPrice(item.qty * item.price)}</strong>
              </div>
            ))}
          </section>
        </div>

        <div className="col-lg-4">
          <div className="summary-box neu-raised">
            <h2 className="h5">خلاصه پرداخت</h2>
            <div className="buy-row">
              <span>جمع کالاها:</span>
              <strong>{formatPrice(order.itemsPrice)}</strong>
            </div>
            <div className="buy-row">
              <span>هزینه ارسال:</span>
              <strong>{order.shippingPrice === 0 ? "رایگان" : formatPrice(order.shippingPrice)}</strong>
            </div>
            <div className="buy-row total-row">
              <span>مبلغ کل:</span>
              <strong>{formatPrice(order.totalPrice)}</strong>
            </div>

            <div className="d-grid gap-2 mt-3">
              {canPayOnline && (
                <button type="button" className="neu-btn neu-btn-primary" disabled={busy} onClick={payHandler}>
                  پرداخت آنلاین
                </button>
              )}
              {isAdmin && !order.isCancelled && !order.isDelivered && (
                <button
                  type="button"
                  className="neu-btn neu-btn-primary"
                  disabled={busy || (order.paymentMethod === "online" && !order.isPaid)}
                  onClick={() => runAction("deliver", "سفارش به‌عنوان تحویل‌شده ثبت شد")}
                >
                  ثبت تحویل سفارش
                </button>
              )}
              {canCancel && (
                <button type="button" className="neu-btn danger-text" disabled={busy} onClick={cancelHandler}>
                  لغو سفارش
                </button>
              )}
            </div>
            {canPayOnline && (
              <small className="muted-text d-block mt-2">
                توجه: درگاه پرداخت این پروژه آزمایشی است و پول واقعی منتقل نمی‌شود.
              </small>
            )}
            {order.isPaid && !order.isCancelled && !order.isDelivered && !isAdmin && (
              <small className="muted-text d-block mt-2">برای لغو سفارش پرداخت‌شده با پشتیبانی تماس بگیرید.</small>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default OrderScreen;
