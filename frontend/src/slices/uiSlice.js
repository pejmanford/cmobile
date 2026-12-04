import { createSlice } from "@reduxjs/toolkit";

// وضعیت رابط کاربری: پنل کشویی سبد خرید و پیام‌های کوتاه (Toast)
const uiSlice = createSlice({
  name: "ui",
  initialState: { cartOpen: false, toast: null },
  reducers: {
    openCart: (state) => {
      state.cartOpen = true;
    },
    closeCart: (state) => {
      state.cartOpen = false;
    },
    showToast: (state, action) => {
      state.toast = { id: Date.now(), type: "info", ...action.payload };
    },
    hideToast: (state) => {
      state.toast = null;
    },
  },
});

export const { openCart, closeCart, showToast, hideToast } = uiSlice.actions;

export default uiSlice.reducer;
