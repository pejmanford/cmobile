// ارسال رایگان برای خرید بالای این مبلغ (تومان)؛ در غیر این صورت هزینه ثابت
const FREE_SHIPPING_THRESHOLD = 5000000;
const SHIPPING_FEE = 150000;

// قیمت‌های سفارش از روی جمع کالاها حساب می‌شود (قیمت‌ها به تومان و عدد صحیح هستند)
function calcPrices(itemsPrice) {
  const shippingPrice = itemsPrice >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  return { itemsPrice, shippingPrice, totalPrice: itemsPrice + shippingPrice };
}

export { calcPrices, FREE_SHIPPING_THRESHOLD, SHIPPING_FEE };
