import { createSlice } from "@reduxjs/toolkit";

const load = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const initialState = {
  cartItems: load("cartItems", []),
  shippingAddress: load("shippingAddress", {}),
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    // افزودن محصول یا تغییر تعداد محصولی که قبلاً در سبد بوده
    addToCart: (state, action) => {
      const item = action.payload;
      const existItem = state.cartItems.find((x) => x._id === item._id);

      if (existItem) {
        state.cartItems = state.cartItems.map((x) => (x._id === existItem._id ? item : x));
      } else {
        state.cartItems.push(item);
      }
    },
    removeFromCart: (state, action) => {
      state.cartItems = state.cartItems.filter((x) => x._id !== action.payload);
    },
    clearCart: (state) => {
      state.cartItems = [];
    },
    saveShippingAddress: (state, action) => {
      state.shippingAddress = action.payload;
    },
    // هنگام خروج، سبد و آدرس کاربر پاک می‌شود تا کاربر بعدی آن‌ها را ندید
    resetCart: (state) => {
      state.cartItems = [];
      state.shippingAddress = {};
    },
  },
});

export const { addToCart, removeFromCart, clearCart, saveShippingAddress, resetCart } = cartSlice.actions;

export default cartSlice.reducer;
