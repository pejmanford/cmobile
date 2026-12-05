import { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Message from "../components/Message";
import Logo from "../components/Logo";
import useDocumentTitle from "../hooks/useDocumentTitle";
import { getErrorMessage } from "../utils/format";

function ForgotPasswordScreen() {
  useDocumentTitle("بازیابی رمز عبور");
  const [email, setEmail] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submitHandler = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);
    setLoading(true);
    try {
      const { data } = await axios.post("/api/users/forgot-password", { email });
      setResult(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-card neu-raised">
      <Logo stacked className="form-logo" />
      <h1 className="h3 mb-3">بازیابی رمز عبور</h1>
      <p className="muted-text">ایمیل حساب خود را وارد کنید تا لینک تعیین رمز جدید ساخته شود.</p>

      {error && (
        <div className="mb-3">
          <Message variant="danger">{error}</Message>
        </div>
      )}

      {result && (
        <div className="mb-3">
          <Message variant="success">{result.message}</Message>
          {result.devResetLink && (
            <div className="mt-3">
              <Message variant="warning">
                ارسال ایمیل در این پروژه فعال نیست. در حالت توسعه، لینک بازیابی:{" "}
                <a href={result.devResetLink}>تعیین رمز جدید</a>
              </Message>
            </div>
          )}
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
            dir="ltr"
            className="neu-input"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <button type="submit" className="neu-btn neu-btn-primary w-100" disabled={loading}>
          {loading ? "در حال ارسال..." : "ساخت لینک بازیابی"}
        </button>
      </form>

      <p className="mt-4 mb-0">
        <Link to="/login">بازگشت به ورود</Link>
      </p>
    </div>
  );
}

export default ForgotPasswordScreen;
