// ===== قالب‌بندی =====
export const formatPrice = (value) => `${Number(value || 0).toLocaleString("fa-IR")} تومان`;

export const faNumber = (value) => Number(value || 0).toLocaleString("fa-IR");

export const formatDate = (value) =>
  new Date(value).toLocaleDateString("fa-IR", { year: "numeric", month: "long", day: "numeric" });

export const formatDateTime = (value) =>
  new Date(value).toLocaleString("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

export const getErrorMessage = (error) =>
  error.response?.data?.message || error.message || "خطایی رخ داد";

// تبدیل ارقام فارسی و عربی به انگلیسی؛ برای فیلدهایی که باید عدد انگلیسی بگیرند (موبایل، کد پستی)
export const toEnDigits = (value) =>
  String(value)
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632));

// ===== ثابت‌ها (فقط برای نمایش؛ قیمت نهایی را سرور حساب می‌کند) =====
export const FREE_SHIPPING_THRESHOLD = 5000000;
export const SHIPPING_FEE = 150000;
export const calcShipping = (itemsPrice) => (itemsPrice >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE);

export const ORDER_STATUS = {
  pending: { label: "در انتظار پرداخت", tone: "warning" },
  processing: { label: "در حال پردازش", tone: "info" },
  delivered: { label: "تحویل شده", tone: "success" },
  cancelled: { label: "لغو شده", tone: "danger" },
};

export const PAYMENT_METHODS = {
  online: "پرداخت آنلاین",
  cod: "پرداخت در محل",
};

export const CATEGORY_IMAGES = {
  موبایل: "/images/phone.svg",
  "کنسول بازی": "/images/console.svg",
  "دسته بازی": "/images/controller.svg",
  بازی: "/images/game.svg",
  "لوازم جانبی": "/images/accessory.svg",
};
