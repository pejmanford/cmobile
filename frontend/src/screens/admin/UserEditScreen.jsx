import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import AdminNav from "../../components/AdminNav";
import Loader from "../../components/Loader";
import Message from "../../components/Message";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { showToast } from "../../slices/uiSlice";
import { getErrorMessage, toEnDigits } from "../../utils/format";

function UserEditScreen() {
  useDocumentTitle("ویرایش کاربر");
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { userInfo } = useSelector((state) => state.auth);

  const [form, setForm] = useState({ firstName: "", lastName: "", phone: "", email: "", isAdmin: false });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const update = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  // مدیر نمی‌تواند دسترسی مدیریت خودش را بردارد (سرور هم بررسی می‌کند)
  const isSelf = userInfo._id === id;

  useEffect(() => {
    let ignore = false;
    axios
      .get(`/api/users/${id}`)
      .then(({ data }) => {
        if (ignore) return;
        const { firstName, lastName, phone, email, isAdmin } = data;
        setForm({ firstName, lastName, phone, email, isAdmin });
      })
      .catch((err) => !ignore && setError(getErrorMessage(err)))
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, [id]);

  const submitHandler = async (e) => {
    e.preventDefault();
    setError("");

    if (!/^09\d{9}$/.test(form.phone)) {
      setError("شماره تلفن باید به شکل 09123456789 باشد");
      return;
    }

    setSaving(true);
    try {
      await axios.put(`/api/users/${id}`, form);
      dispatch(showToast({ type: "success", message: "اطلاعات کاربر ذخیره شد" }));
      navigate("/admin/users");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <h1 className="h3 mb-3">ویرایش کاربر</h1>
      <AdminNav />

      {loading ? (
        <Loader />
      ) : (
        <form onSubmit={submitHandler} className="detail-section neu-raised mt-0" style={{ maxWidth: "640px" }}>
          {error && (
            <div className="mb-3">
              <Message variant="danger">{error}</Message>
            </div>
          )}

          <div className="row">
            <div className="col-md-6 form-group">
              <label htmlFor="firstName" className="neu-label">
                نام
              </label>
              <input
                id="firstName"
                className="neu-input"
                required
                value={form.firstName}
                onChange={(e) => update("firstName", e.target.value)}
              />
            </div>
            <div className="col-md-6 form-group">
              <label htmlFor="lastName" className="neu-label">
                نام خانوادگی
              </label>
              <input
                id="lastName"
                className="neu-input"
                required
                value={form.lastName}
                onChange={(e) => update("lastName", e.target.value)}
              />
            </div>
            <div className="col-md-6 form-group">
              <label htmlFor="phone" className="neu-label">
                شماره تلفن
              </label>
              <input
                id="phone"
                type="tel"
                dir="ltr"
                className="neu-input"
                placeholder="09123456789"
                required
                value={form.phone}
                onChange={(e) => update("phone", toEnDigits(e.target.value))}
              />
            </div>
            <div className="col-md-6 form-group">
              <label htmlFor="email" className="neu-label">
                ایمیل
              </label>
              <input
                id="email"
                type="email"
                dir="ltr"
                className="neu-input"
                required
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
              />
            </div>
          </div>

          <label className="neu-check mb-4">
            <input
              type="checkbox"
              checked={form.isAdmin}
              disabled={isSelf}
              onChange={(e) => update("isAdmin", e.target.checked)}
            />
            <span>
              دسترسی مدیر
              {isSelf && <small className="d-block muted-text">نمی‌توانید دسترسی مدیریت خودتان را بردارید</small>}
            </span>
          </label>

          <div className="d-flex gap-2">
            <button type="submit" className="neu-btn neu-btn-primary" disabled={saving}>
              {saving ? "در حال ذخیره..." : "ذخیره"}
            </button>
            <Link to="/admin/users" className="neu-btn">
              انصراف
            </Link>
          </div>
        </form>
      )}
    </>
  );
}

export default UserEditScreen;
