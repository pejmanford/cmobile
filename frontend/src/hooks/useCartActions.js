import { useDispatch, useSelector } from "react-redux";
import { addToCart } from "../slices/cartSlice";
import { openCart, showToast } from "../slices/uiSlice";
import { toCartItem } from "../utils/cart";

// افزودن محصول به سبد با رعایت موجودی، سپس باز کردن پنل کشویی
function useCartActions() {
  const dispatch = useDispatch();
  const { cartItems } = useSelector((state) => state.cart);

  const addProduct = (product, qty = 1) => {
    if (product.countInStock <= 0) return;

    const existing = cartItems.find((x) => x._id === product._id);
    const currentQty = existing ? existing.qty : 0;

    if (currentQty >= product.countInStock) {
      dispatch(showToast({ type: "danger", message: "همه موجودی این محصول در سبد شماست" }));
      dispatch(openCart());
      return;
    }

    const nextQty = Math.min(currentQty + qty, product.countInStock);
    dispatch(addToCart(toCartItem(product, nextQty)));
    if (nextQty < currentQty + qty) {
      dispatch(showToast({ type: "info", message: "تعداد به حداکثر موجودی محدود شد" }));
    }
    dispatch(openCart());
  };

  return { addProduct };
}

export default useCartActions;
