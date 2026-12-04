import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { HeartIcon } from "./Icons";
import { setCredentials } from "../slices/authSlice";
import { showToast } from "../slices/uiSlice";
import { getErrorMessage } from "../utils/format";

// دکمه قلب برای افزودن یا حذف از علاقه‌مندی‌ها
function WishlistButton({ productId, className = "" }) {
  const { userInfo } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [busy, setBusy] = useState(false);

  const active = Boolean(userInfo?.wishlist?.includes(productId));

  const clickHandler = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!userInfo) {
      navigate(`/login?redirect=${location.pathname}`);
      return;
    }

    setBusy(true);
    try {
      const { data } = await axios.post(`/api/users/wishlist/${productId}`);
      dispatch(setCredentials(data));
      dispatch(
        showToast({
          type: "info",
          message: data.wishlist.includes(productId)
            ? "به علاقه‌مندی‌ها اضافه شد"
            : "از علاقه‌مندی‌ها حذف شد",
        })
      );
    } catch (err) {
      dispatch(showToast({ type: "danger", message: getErrorMessage(err) }));
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      className={`neu-btn wish-btn ${active ? "active" : ""} ${className}`}
      onClick={clickHandler}
      disabled={busy}
      aria-pressed={active}
      aria-label={active ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}
    >
      <HeartIcon filled={active} />
    </button>
  );
}

export default WishlistButton;
