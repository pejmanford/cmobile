import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import Message from "../components/Message";
import Logo from "../components/Logo";
import useDocumentTitle from "../hooks/useDocumentTitle";
import { setCredentials } from "../slices/authSlice";
import { getErrorMessage, toEnDigits } from "../utils/format";

function RegisterScreen() {
  useDocumentTitle("ثبت‌نام");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get("redirect") || "/";
  const { userInfo } = useSelector((state) => state.auth);

  useEffect(() => {
    if (userInfo) navigate(redirect, { replace: true });
  }, [userInfo, redirect, navigate]);

  const submitHandler = async (e) => {
    e.preventDefault();
    setError("");

    // بررسی‌های اولیه در مرورگر (سرور هم دوباره بررسی می‌کند)
    if (!/^09\d{9}$/.test(phone)) {
      setError("شماره تلفن باید به شکل 09123456789 باشد");
      return;
    }
    if (password.length < 6) {
      setError("رمز عبور باید حداقل ۶ کاراکتر باشد");
      return;
    }
    if (password !== confirmPassword) {
      setError("رمز عبور و تکرار آن یکسان نیستند");
      return;
    }

    setLoading(true);
    try {
      const { data } = await axios.post("/api/users", {
        firstName,
        lastName,
        phone,
        email,
        password,
      });
      dispatch(setCredentials(data));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-card neu-raised">
      <Logo stacked className="form-logo" />
      <h1 className="h3 mb-4">ثبت‌نام</h1>

      {error && (
        <div className="mb-3">
          <Message variant="danger">{error}</Message>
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
            placeholder="09123456789"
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
            placeholder="example@email.com"
            dir="ltr"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="password" className="neu-label">
            رمز عبور
          </label>
          <input
            id="password"
            type="password"
            className="neu-input"
            dir="ltr"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="confirmPassword" className="neu-label">
            تکرار رمز عبور
          </label>
          <input
            id="confirmPassword"
            type="password"
            className="neu-input"
            dir="ltr"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </div>

        <button type="submit" className="neu-btn neu-btn-primary w-100" disabled={loading}>
          {loading ? "در حال ثبت‌نام..." : "ثبت‌نام"}
        </button>
      </form>

      <p className="mt-4 mb-0">
        قبلاً ثبت‌نام کرده‌اید؟{" "}
        <Link to={redirect !== "/" ? `/login?redirect=${redirect}` : "/login"}>وارد شوید</Link>
      </p>
    </div>
  );
}

export default RegisterScreen;
