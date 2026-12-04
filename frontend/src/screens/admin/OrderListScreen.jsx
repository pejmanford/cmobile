import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import AdminNav from "../../components/AdminNav";
import Loader from "../../components/Loader";
import Message from "../../components/Message";
import Pagination from "../../components/Pagination";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { ORDER_STATUS, PAYMENT_METHODS, formatDate, formatPrice, getErrorMessage } from "../../utils/format";

function OrderListScreen() {
  useDocumentTitle("مدیریت سفارش‌ها");
  const [result, setResult] = useState({ orders: [], page: 1, pages: 1, total: 0 });
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    axios
      .get("/api/orders", { params: { page, status } })
      .then(({ data }) => !ignore && setResult(data))
      .catch((err) => !ignore && setError(getErrorMessage(err)))
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, [page, status]);

  return (
    <>
      <h1 className="h3 mb-3">مدیریت سفارش‌ها</h1>
      <AdminNav />

      <div className="admin-toolbar">
        <label className="sort-box">
          نمایش:
          <select
            className="neu-select"
            value={status}
            onChange={(e) => {
              setPage(1);
              setStatus(e.target.value);
            }}
          >
            <option value="">همه سفارش‌ها</option>
            <option value="active">در جریان</option>
            <option value="delivered">تحویل‌شده</option>
            <option value="cancelled">لغوشده</option>
          </select>
        </label>
      </div>

      {loading ? (
        <Loader />
      ) : error ? (
        <Message variant="danger">{error}</Message>
      ) : result.orders.length === 0 ? (
        <Message>سفارشی پیدا نشد.</Message>
      ) : (
        <>
          <div className="table-wrap neu-raised">
            <table className="data-table">
              <thead>
                <tr>
                  <th>کد</th>
                  <th>مشتری</th>
                  <th>تاریخ</th>
                  <th>مبلغ</th>
                  <th>پرداخت</th>
                  <th>وضعیت</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {result.orders.map((o) => (
                  <tr key={o._id}>
                    <td data-label="کد">{o._id.slice(-8).toUpperCase()}</td>
                    <td data-label="مشتری">{o.user ? `${o.user.firstName} ${o.user.lastName}` : "کاربر حذف‌شده"}</td>
                    <td data-label="تاریخ">{formatDate(o.createdAt)}</td>
                    <td data-label="مبلغ">{formatPrice(o.totalPrice)}</td>
                    <td data-label="پرداخت">
                      {PAYMENT_METHODS[o.paymentMethod]} - {o.isPaid ? "پرداخت‌شده" : "پرداخت‌نشده"}
                    </td>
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
          <Pagination page={result.page} pages={result.pages} onChange={setPage} />
        </>
      )}
    </>
  );
}

export default OrderListScreen;
