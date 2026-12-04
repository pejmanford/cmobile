// تبدیل محصول به آیتم سبد خرید (فقط اطلاعات لازم)
export const toCartItem = (product, qty) => ({
  _id: product._id,
  name: product.name,
  image: product.image,
  price: product.finalPrice,
  originalPrice: product.price,
  discount: product.discount,
  countInStock: product.countInStock,
  qty,
});
