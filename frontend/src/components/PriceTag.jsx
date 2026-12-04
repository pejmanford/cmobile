import { formatPrice, faNumber } from "../utils/format";

// نمایش قیمت نهایی؛ اگر تخفیف دارد، قیمت قبلی و درصد تخفیف هم نشان داده می‌شود
function PriceTag({ price, finalPrice, discount }) {
  return (
    <span className="price-tag">
      <span className="product-price">{formatPrice(finalPrice)}</span>
      {discount > 0 && (
        <span className="price-old">
          <del>{formatPrice(price)}</del>
          <span className="discount-badge">{faNumber(discount)}٪ تخفیف</span>
        </span>
      )}
    </span>
  );
}

export default PriceTag;
