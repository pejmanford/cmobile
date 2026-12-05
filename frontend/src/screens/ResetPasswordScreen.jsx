import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import Message from "../components/Message";
import Logo from "../components/Logo";
import useDocumentTitle from "../hooks/useDocumentTitle";
import { getErrorMessage } from "../utils/format";

function ResetPasswordScreen() {
  useDocumentTitle("تعیین رمز عبور جدید");
  const { token } = useParams();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const submitHandler = async (e) => {
    e.preventDefault();
    setError("");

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
      const { data } = await axios.put(`/api/users/reset-password/${token}`, { password });
      setSuccess(data.message);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-card neu-raised">
      <Logo stacked className="form-logo" />
      <h1 className="h3 mb-4">تعیین رمز عبور جدید</h1>

      {error && (
        <div className="mb-3">
          <Message variant="danger">{error}</Message>
        </div>
      )}

      {success ? (
        <>
          <Message variant="success">{success}</Message>
          <Link to="/login" className="neu-btn neu-btn-primary w-100 mt-3">
            ورود به حساب
          </Link>
        </>
      ) : (
        <form onSubmit={submitHandler}>
          <div className="form-group">
            <label htmlFor="password" className="neu-label">
              رمز عبور جدید
            </label>
            <input
              id="password"
              type="password"
              dir="ltr"
              className="neu-input"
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
              dir="ltr"
              className="neu-input"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
          <button type="submit" className="neu-btn neu-btn-primary w-100" disabled={loading}>
            {loading ? "در حال ذخیره..." : "ذخیره رمز جدید"}
          </button>
        </form>
      )}
    </div>
  );
}

export default ResetPasswordScreen;
