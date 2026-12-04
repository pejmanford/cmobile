import { Link } from "react-router-dom";
import Rating from "./Rating";
import PriceTag from "./PriceTag";
import WishlistButton from "./WishlistButton";
import { CartIcon } from "./Icons";
import useCartActions from "../hooks/useCartActions";
import { faNumber } from "../utils/format";

// کارت نمایش یک محصول در لیست‌ها
function Product({ product }) {
  const { addProduct } = useCartActions();
  const outOfStock = product.countInStock === 0;

  return (
    <div className="product-card neu-raised">
      <div className="product-card-media">
        <Link to={`/product/${product._id}`} aria-label={product.name}>
          <img src={product.image} alt={product.name} loading="lazy" />
        </Link>
        {product.discount > 0 && <span className="discount-corner">{faNumber(product.discount)}٪</span>}
        <WishlistButton productId={product._id} className="card-wish" />
      </div>

      <Link to={`/product/${product._id}`} className="product-title">
        {product.name}
      </Link>

      <div className="my-2">
        <Rating value={product.rating} text={product.numReviews ? `(${faNumber(product.numReviews)})` : "بدون نظر"} />
      </div>

      <div className="mt-auto">
        <PriceTag price={product.price} finalPrice={product.finalPrice} discount={product.discount} />
        <div className="product-card-foot">
          {outOfStock ? (
            <span className="stock-text out">ناموجود</span>
          ) : product.countInStock <= 3 ? (
            <span className="stock-text low">فقط {faNumber(product.countInStock)} عدد باقی مانده</span>
          ) : (
            <span className="stock-text in">موجود</span>
          )}
          <button
            type="button"
            className="neu-btn neu-btn-primary"
            disabled={outOfStock}
            onClick={() => addProduct(product, 1)}
            aria-label={`افزودن ${product.name} به سبد خرید`}
          >
            <CartIcon width={18} height={18} />
            افزودن
          </button>
        </div>
      </div>
    </div>
  );
}

export default Product;
