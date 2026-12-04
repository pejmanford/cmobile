import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import AdminNav from "../../components/AdminNav";
import Loader from "../../components/Loader";
import Message from "../../components/Message";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { ORDER_STATUS, faNumber, formatDate, formatPrice, getErrorMessage } from "../../utils/format";

function DashboardScreen() {
  useDocumentTitle("پنل مدیریت");
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    axios
      .get("/api/orders/stats")
      .then(({ data }) => !ignore && setStats(data))
      .catch((err) => !ignore && setError(getErrorMessage(err)));
    return () => {
      ignore = true;
    };
  }, []);

  const maxDay = stats ? Math.max(...stats.last7Days.map((d) => d.total), 1) : 1;

  return (
    <>
      <h1 className="h3 mb-3">پنل مدیریت</h1>
      <AdminNav />

      {error ? (
        <Message variant="danger">{error}</Message>
      ) : !stats ? (
        <Loader />
      ) : (
        <>
          <div className="stat-grid">
            <div className="stat-card neu-raised">
              <span>درآمد (سفارش‌های پرداخت‌شده)</span>
              <strong>{formatPrice(stats.revenue)}</strong>
            </div>
            <div className="stat-card neu-raised">
              <span>سفارش‌ها</span>
              <strong>{faNumber(stats.ordersCount)}</strong>
              <small>{faNumber(stats.activeOrders)} سفارش در جریان</small>
            </div>
            <div className="stat-card neu-raised">
              <span>محصولات</span>
              <strong>{faNumber(stats.productsCount)}</strong>
            </div>
            <div className="stat-card neu-raised">
              <span>کاربران</span>
              <strong>{faNumber(stats.usersCount)}</strong>
            </div>
          </div>

          <div className="row g-4">
            <div className="col-lg-7">
              <section className="detail-section neu-raised mt-0">
                <h2 className="h5 mb-3">فروش ۷ روز اخیر</h2>
                <div className="bar-chart" role="img" aria-label="نمودار فروش هفت روز اخیر">
                  {stats.last7Days.map((d) => (
                    <div key={d.date} className="bar-col">
                      <div className="bar-track neu-inset">
                        <div className="bar-fill" style={{ height: `${(d.total / maxDay) * 100}%` }} title={formatPrice(d.total)} />
                      </div>
                      <small>{new Date(d.date).toLocaleDateString("fa-IR", { weekday: "short" })}</small>
                    </div>
                  ))}
                </div>
              </section>

              <section className="detail-section neu-raised">
                <h2 className="h5 mb-3">آخرین سفارش‌ها</h2>
                {stats.recentOrders.length === 0 ? (
                  <Message>هنوز سفارشی ثبت نشده است.</Message>
                ) : (
                  stats.recentOrders.map((o) => (
                    <div key={o._id} className="summary-line">
                      <Link to={`/order/${o._id}`}>
                        {o._id.slice(-8).toUpperCase()} - {o.user ? `${o.user.firstName} ${o.user.lastName}` : "کاربر حذف‌شده"}
                      </Link>
                      <span>
                        <small className="muted-text">{formatDate(o.createdAt)}</small>{" "}
                        <span className={`status-badge ${ORDER_STATUS[o.status].tone}`}>{ORDER_STATUS[o.status].label}</span>
                      </span>
                    </div>
                  ))
                )}
              </section>
            </div>

            <div className="col-lg-5">
              <section className="detail-section neu-raised mt-0">
                <h2 className="h5 mb-3">موجودی کم</h2>
                {stats.lowStock.length === 0 ? (
                  <Message variant="success">موجودی همه محصولات مناسب است.</Message>
                ) : (
                  stats.lowStock.map((p) => (
                    <div key={p._id} className="summary-line">
                      <Link to={`/admin/product/${p._id}/edit`}>{p.name}</Link>
                      <span className={`stock-text ${p.countInStock === 0 ? "out" : "low"}`}>
                        {p.countInStock === 0 ? "ناموجود" : `${faNumber(p.countInStock)} عدد`}
                      </span>
                    </div>
                  ))
                )}
              </section>
            </div>
          </div>
        </>
      )}
    </>
  );
}

export default DashboardScreen;
