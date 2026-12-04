import { useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import Message from "../components/Message";
import useDocumentTitle from "../hooks/useDocumentTitle";
import { setCredentials } from "../slices/authSlice";
import { getErrorMessage, toEnDigits } from "../utils/format";

function ProfileScreen() {
  useDocumentTitle("حساب کاربری من");
  const { userInfo } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  const [firstName, setFirstName] = useState(userInfo.firstName);
  const [lastName, setLastName] = useState(userInfo.lastName);
  const [phone, setPhone] = useState(userInfo.phone);
  const [email, setEmail] = useState(userInfo.email);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const submitHandler = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!/^09\d{9}$/.test(phone)) {
      setError("شماره تلفن باید به شکل 09123456789 باشد");
      return;
    }
    if (password && password !== confirmPassword) {
      setError("رمز عبور و تکرار آن یکسان نیستند");
      return;
    }

    setLoading(true);
    try {
      // اگر رمز جدید خالی باشد، تغییر نمی‌کند
      const { data } = await axios.put("/api/users/profile", {
        firstName,
        lastName,
        phone,
        email,
        password,
      });
      dispatch(setCredentials(data));
      setPassword("");
      setConfirmPassword("");
      setSuccess("اطلاعات شما با موفقیت ذخیره شد");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-card neu-raised">
      <h1 className="h3 mb-3">حساب کاربری من</h1>

      <div className="d-flex gap-2 flex-wrap mb-4">
        <Link to="/orders" className="neu-btn">
          سفارش‌های من
        </Link>
        <Link to="/wishlist" className="neu-btn">
          علاقه‌مندی‌ها
        </Link>
        {userInfo.isAdmin && (
          <Link to="/admin" className="neu-btn">
            پنل مدیریت
          </Link>
        )}
      </div>

      {error && (
        <div className="mb-3">
          <Message variant="danger">{error}</Message>
        </div>
      )}
      {success && (
        <div className="mb-3">
          <Message variant="success">{success}</Message>
        </div>
      )}

      <form onSubmit={submitHandler}>
        <div className="row">
          <div className="col-sm-6 form-group">
            <label htmlFor="firstName" className="neu-label">
              نام
            </label>
            <input
              id="firstName"
              type="text"
              className="neu-input"
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
          </div>
          <div className="col-sm-6 form-group">
            <label htmlFor="lastName" className="neu-label">
              نام خانوادگی
            </label>
            <input
              id="lastName"
              type="text"
              className="neu-input"
              required
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="phone" className="neu-label">
            شماره تلفن
          </label>
          <input
            id="phone"
            type="tel"
            className="neu-input"
            dir="ltr"
            required
            value={phone}
            onChange={(e) => setPhone(toEnDigits(e.target.value))}
          />
        </div>

        <div className="form-group">
          <label htmlFor="email" className="neu-label">
            ایمیل
          </label>
          <input
            id="email"
            type="email"
            className="neu-input"
            dir="ltr"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="password" className="neu-label">
            رمز عبور جدید (اختیاری)
          </label>
          <input
            id="password"
            type="password"
            className="neu-input"
            dir="ltr"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="confirmPassword" className="neu-label">
            تکرار رمز عبور جدید
          </label>
          <input
            id="confirmPassword"
            type="password"
            className="neu-input"
            dir="ltr"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </div>

        <button type="submit" className="neu-btn neu-btn-primary w-100" disabled={loading}>
          {loading ? "در حال ذخیره..." : "ذخیره تغییرات"}
        </button>
      </form>
    </div>
  );
}

export default ProfileScreen;
