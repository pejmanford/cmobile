import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Loader from "../components/Loader";
import Message from "../components/Message";
import useDocumentTitle from "../hooks/useDocumentTitle";
import { ORDER_STATUS, PAYMENT_METHODS, faNumber, formatDate, formatPrice, getErrorMessage } from "../utils/format";

function MyOrdersScreen() {
  useDocumentTitle("سفارش‌های من");
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    axios
      .get("/api/orders/mine")
      .then(({ data }) => !ignore && setOrders(data))
      .catch((err) => !ignore && setError(getErrorMessage(err)))
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <>
      <h1 className="h3 mb-4">سفارش‌های من</h1>

      {loading ? (
        <Loader />
      ) : error ? (
        <Message variant="danger">{error}</Message>
      ) : orders.length === 0 ? (
        <Message>
          هنوز سفارشی ثبت نکرده‌اید. <Link to="/products">شروع خرید</Link>
        </Message>
      ) : (
        <div className="table-wrap neu-raised">
          <table className="data-table">
            <thead>
              <tr>
                <th>کد سفارش</th>
                <th>تاریخ</th>
                <th>تعداد کالا</th>
                <th>مبلغ کل</th>
                <th>پرداخت</th>
                <th>وضعیت</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o._id}>
                  <td data-label="کد سفارش">{o._id.slice(-8).toUpperCase()}</td>
                  <td data-label="تاریخ">{formatDate(o.createdAt)}</td>
                  <td data-label="تعداد کالا">{faNumber(o.orderItems.reduce((a, i) => a + i.qty, 0))}</td>
                  <td data-label="مبلغ کل">{formatPrice(o.totalPrice)}</td>
                  <td data-label="پرداخت">{PAYMENT_METHODS[o.paymentMethod]}</td>
                  <td data-label="وضعیت">
                    <span className={`status-badge ${ORDER_STATUS[o.status].tone}`}>{ORDER_STATUS[o.status].label}</span>
                  </td>
                  <td>
                    <Link to={`/order/${o._id}`} className="neu-btn">
                      جزئیات
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

export default MyOrdersScreen;
