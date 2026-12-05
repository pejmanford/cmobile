import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import Message from "../components/Message";
import Logo from "../components/Logo";
import useDocumentTitle from "../hooks/useDocumentTitle";
import { setCredentials } from "../slices/authSlice";
import { getErrorMessage } from "../utils/format";

function LoginScreen() {
  useDocumentTitle("ورود");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
    setLoading(true);
    try {
      const { data } = await axios.post("/api/users/login", { email, password });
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
      <h1 className="h3 mb-4">ورود به حساب کاربری</h1>

      {error && (
        <div className="mb-3">
          <Message variant="danger">{error}</Message>
        </div>
      )}

      <form onSubmit={submitHandler}>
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

        <button type="submit" className="neu-btn neu-btn-primary w-100" disabled={loading}>
          {loading ? "در حال ورود..." : "ورود"}
        </button>
      </form>

      <p className="mt-4 mb-2">
        <Link to="/forgot-password">رمز عبور را فراموش کرده‌اید؟</Link>
      </p>
      <p className="mb-0">
        حساب کاربری ندارید؟{" "}
        <Link to={redirect !== "/" ? `/register?redirect=${redirect}` : "/register"}>ثبت‌نام کنید</Link>
      </p>
    </div>
  );
}

export default LoginScreen;
