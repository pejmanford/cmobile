import jwt from "jsonwebtoken";

// ساخت توکن JWT و ذخیره آن در کوکی امن (HttpOnly)
const generateToken = (res, userId) => {
  const token = jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: "30d",
  });

  // پیش‌فرض: در production کوکی فقط روی HTTPS ست می‌شود.
  // برای اجرای بدون دامنه و HTTPS (مثلاً http://IP:5000) در .env مقدار COOKIE_SECURE=false بگذارید.
  const secureCookie = process.env.COOKIE_SECURE
    ? process.env.COOKIE_SECURE === "true"
    : process.env.NODE_ENV === "production";

  res.cookie("jwt", token, {
    httpOnly: true, // جاوااسکریپت مرورگر به کوکی دسترسی ندارد
    secure: secureCookie,
    sameSite: "strict",
    maxAge: 30 * 24 * 60 * 60 * 1000, // ۳۰ روز
  });
};

export default generateToken;
