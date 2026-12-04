import { Link } from "react-router-dom";
import Rating from "./Rating";
import PriceTag from "./PriceTag";
import { CartIcon, ChevronLeftIcon, ChevronRightIcon } from "./Icons";
import useSlider from "../hooks/useSlider";
import useCartActions from "../hooks/useCartActions";
import { faNumber } from "../utils/format";

// کاروسل محصولات پربامتیاز در صفحه اصلی؛ خودکار می‌چرخد و با نگه‌داشتن ماوس متوقف می‌شود
function ProductCarousel({ products = [] }) {
  const { index, go, pauseHandlers } = useSlider(products.length, 5000);
  const { addProduct } = useCartActions();

  if (products.length === 0) return null;

  const product = products[index];
  const productLink = `/product/${product._id}`;

  return (
    <section
      className="hero-slider product-carousel neu-raised"
      aria-roledescription="carousel"
      aria-label="محصولات پربامتیاز"
      {...pauseHandlers}
    >
      <div className="hero-slide" key={product._id} aria-live="polite">
        <Link to={productLink} className="hero-image neu-inset" aria-label={product.name}>
          <img src={product.image} alt={product.name} />
        </Link>

        <div className="hero-text">
          <h3 className="h5">
            <Link to={productLink}>{product.name}</Link>
          </h3>
          <div className="my-2">
            <Rating
              value={product.rating}
              text={product.numReviews ? `${faNumber(product.rating)} (${faNumber(product.numReviews)} نظر)` : "بدون نظر"}
            />
          </div>
          <PriceTag price={product.price} finalPrice={product.finalPrice} discount={product.discount} />
          <div className="carousel-actions">
            <Link to={productLink} className="neu-btn">
              مشاهده محصول
            </Link>
            <button
              type="button"
              className="neu-btn neu-btn-primary"
              disabled={product.countInStock === 0}
              onClick={() => addProduct(product, 1)}
              aria-label={`افزودن ${product.name} به سبد خرید`}
            >
              <CartIcon width={18} height={18} />
              افزودن به سبد
            </button>
          </div>
        </div>
      </div>

      <div className="hero-controls">
        <button type="button" className="neu-btn icon-btn" onClick={() => go(index - 1)} aria-label="محصول قبلی">
          <ChevronRightIcon />
        </button>
        <div className="hero-dots">
          {products.map((p, i) => (
            <button
              key={p._id}
              type="button"
              className={`hero-dot ${i === index ? "on" : ""}`}
              onClick={() => go(i)}
              aria-label={`اسلاید ${i + 1}`}
              aria-current={i === index}
            />
          ))}
        </div>
        <button type="button" className="neu-btn icon-btn" onClick={() => go(index + 1)} aria-label="محصول بعدی">
          <ChevronLeftIcon />
        </button>
      </div>
    </section>
  );
}

export default ProductCarousel;
