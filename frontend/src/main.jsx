import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";
import axios from "axios";
import store from "./store";
import { logout } from "./slices/authSlice";

import "bootstrap/dist/css/bootstrap.rtl.min.css";
import "./index.css";

import App from "./App.jsx";

// اگر سرور بگوید نشست کاربر نامعتبر است (کوکی منقضی شده)، کاربر از سایت خارج می‌شود
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || "";
    if (
      error.response?.status === 401 &&
      store.getState().auth.userInfo &&
      !url.includes("/api/users/login")
    ) {
      store.dispatch(logout());
    }
    return Promise.reject(error);
  }
);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Provider>
  </StrictMode>
);
