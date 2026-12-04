import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import Rating from "../components/Rating";
import RatingInput from "../components/RatingInput";
import PriceTag from "../components/PriceTag";
import WishlistButton from "../components/WishlistButton";
import Loader from "../components/Loader";
import Message from "../components/Message";
import useCartActions from "../hooks/useCartActions";
import useDocumentTitle from "../hooks/useDocumentTitle";
import { showToast } from "../slices/uiSlice";
import { faNumber, formatDate, getErrorMessage } from "../utils/format";

function ProductScreen() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { addProduct } = useCartActions();
  const { userInfo } = useSelector((state) => state.auth);

  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  useDocumentTitle(product ? product.name : "محصول");

  useEffect(() => {
    let ignore = false;

    const fetchProduct = async () => {
      setError("");
      try {
        const { data } = await axios.get(`/api/products/${id}`);
        if (!ignore) setProduct(data);
      } catch (err) {
        if (!ignore) setError(getErrorMessage(err));
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    fetchProduct();
    return () => {
      ignore = true;
    };
  }, [id, reload]);

  // وقتی محصول عوض می‌شود، تعداد انتخابی دوباره ۱ شود
  useEffect(() => {
    setQty(1);
    setLoading(true);
  }, [id]);

  const submitReview = async (e) => {
    e.preventDefault();
    setReviewError("");
    if (rating === 0) {
      setReviewError("لطفاً امتیاز خود را انتخاب کنید");
      return;
    }
    setSubmitting(true);
    try {
      await axios.post(`/api/products/${id}/reviews`, { rating, comment });
      setRating(0);
      setComment("");
      dispatch(showToast({ type: "success", message: "نظر شما ثبت شد. سپاسگزاریم!" }));
      setReload((n) => n + 1);
    } catch (err) {
      setReviewError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const deleteReview = async (reviewId) => {
    if (!window.confirm("این نظر حذف شود؟")) return;
    try {
      await axios.delete(`/api/products/${id}/reviews/${reviewId}`);
      dispatch(showToast({ type: "info", message: "نظر حذف شد" }));
      setReload((n) => n + 1);
    } catch (err) {
      dispatch(showToast({ type: "danger", message: getErrorMessage(err) }));
    }
  };

  if (loading) return <Loader />;
  if (error) {
    return (
      <>
        <Link to="/products" className="neu-btn mb-4">
          بازگشت
        </Link>
        <Message variant="danger">{error}</Message>
      </>
    );
  }

  const alreadyReviewed = userInfo && product.reviews.some((r) => r.user === userInfo._id);
  const distribution = [5, 4, 3, 2, 1].map((star) => {
    const count = product.reviews.filter((r) => r.rating === star).length;
    return { star, count, percent: product.numReviews ? (count / product.numReviews) * 100 : 0 };
  });

  return (
    <>
      <Link to="/products" className="neu-btn mb-4">
        بازگشت به محصولات
      </Link>

      <div className="row g-4">
        <div className="col-md-5">
          <div className="product-detail-image neu-raised">
            <img src={product.image} alt={product.name} />
            {product.discount > 0 && <span className="discount-corner">{faNumber(product.discount)}٪</span>}
          </div>
        </div>

        <div className="col-md-4">
          <div className="product-info neu-raised">
            <h1 className="h4">{product.name}</h1>
            <div className="mb-3">
              <Rating
                value={product.rating}
                text={product.numReviews ? `${faNumber(product.rating)} (${faNumber(product.numReviews)} نظر)` : "هنوز نظری ثبت نشده"}
              />
            </div>
            <p className="mb-2">
              <strong>برند:</strong> {product.brand}
            </p>
            <p className="mb-3">
              <strong>دسته‌بندی:</strong>{" "}
              <Link to={`/products?category=${encodeURIComponent(product.category)}`}>{product.category}</Link>
            </p>
            <p className="muted-text mb-0">{product.description}</p>
          </div>
        </div>

        <div className="col-md-3">
          <div className="buy-box neu-raised">
            <div className="mb-3">
              <PriceTag price={product.price} finalPrice={product.finalPrice} discount={product.discount} />
            </div>

            <div className="buy-row">
              <span>وضعیت:</span>
              {product.countInStock > 0 ? (
                <span className={`stock-text ${product.countInStock <= 3 ? "low" : "in"}`}>
                  {product.countInStock <= 3 ? `فقط ${faNumber(product.countInStock)} عدد` : "موجود"}
                </span>
              ) : (
                <span className="stock-text out">ناموجود</span>
              )}
            </div>

            {product.countInStock > 0 && (
              <div className="buy-row">
                <label htmlFor="qty">تعداد:</label>
                <select
                  id="qty"
                  className="neu-select"
                  style={{ width: "auto", minWidth: "80px" }}
                  value={qty}
                  onChange={(e) => setQty(Number(e.target.value))}
                >
                  {[...Array(Math.min(product.countInStock, 10)).keys()].map((x) => (
                    <option key={x + 1} value={x + 1}>
                      {faNumber(x + 1)}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="d-flex gap-2 mt-3">
              <button
                type="button"
                className="neu-btn neu-btn-primary flex-grow-1"
                disabled={product.countInStock === 0}
                onClick={() => addProduct(product, qty)}
              >
                افزودن به سبد خرید
              </button>
              <WishlistButton productId={product._id} />
            </div>
          </div>
        </div>
      </div>

      {product.specs.length > 0 && (
        <section className="detail-section neu-raised">
          <h2 className="h5 mb-3">مشخصات فنی</h2>
          <table className="specs-table">
            <tbody>
              {product.specs.map((s) => (
                <tr key={s.key}>
                  <th scope="row">{s.key}</th>
                  <td>{s.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <section className="detail-section neu-raised" id="reviews">
        <h2 className="h5 mb-4">نظرات کاربران</h2>

        <div className="row g-4">
          <div className="col-lg-4">
            <div className="rating-summary neu-inset">
              <div className="rating-big">{faNumber(product.rating)}</div>
              <Rating value={product.rating} />
              <small>از {faNumber(product.numReviews)} نظر</small>
              <div className="dist">
                {distribution.map((d) => (
                  <div key={d.star} className="dist-row">
                    <span>{faNumber(d.star)} ★</span>
                    <div className="progress-track">
                      <div className="progress-fill star" style={{ width: `${d.percent}%` }} />
                    </div>
                    <span>{faNumber(d.count)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4">
              <h3 className="h6">ثبت نظر شما</h3>
              {!userInfo ? (
                <Message>
                  برای ثبت نظر ابتدا <Link to={`/login?redirect=/product/${id}`}>وارد شوید</Link>.
                </Message>
              ) : alreadyReviewed ? (
                <Message variant="success">شما قبلاً برای این محصول نظر ثبت کرده‌اید.</Message>
              ) : (
                <form onSubmit={submitReview}>
                  {reviewError && (
                    <div className="mb-3">
                      <Message variant="danger">{reviewError}</Message>
                    </div>
                  )}
                  <div className="form-group">
                    <span className="neu-label">امتیاز</span>
                    <RatingInput value={rating} onChange={setRating} />
                  </div>
                  <div className="form-group">
                    <label htmlFor="comment" className="neu-label">
                      نظر
                    </label>
                    <textarea
                      id="comment"
                      className="neu-input"
                      rows="4"
                      maxLength="1000"
                      required
                      placeholder="تجربه خود را از این محصول بنویسید..."
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                    />
                  </div>
                  <button type="submit" className="neu-btn neu-btn-primary w-100" disabled={submitting}>
                    {submitting ? "در حال ثبت..." : "ثبت نظر"}
                  </button>
                </form>
              )}
            </div>
          </div>

          <div className="col-lg-8">
            {product.reviews.length === 0 ? (
              <Message>هنوز نظری ثبت نشده است. اولین نفر باشید!</Message>
            ) : (
              product.reviews.map((r) => (
                <article key={r._id} className="review neu-inset">
                  <div className="review-head">
                    <div>
                      <strong>{r.name}</strong>
                      <small className="muted-text d-block">{formatDate(r.createdAt)}</small>
                    </div>
                    <Rating value={r.rating} />
                  </div>
                  <p className="mb-0">{r.comment}</p>
                  {userInfo && (userInfo.isAdmin || userInfo._id === r.user) && (
                    <button type="button" className="neu-btn danger-text review-delete" onClick={() => deleteReview(r._id)}>
                      حذف نظر
                    </button>
                  )}
                </article>
              ))
            )}
          </div>
        </div>
      </section>
    </>
  );
}

export default ProductScreen;
