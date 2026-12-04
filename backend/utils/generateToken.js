import jwt from "jsonwebtoken";

// ساخت توکن JWT و ذخیره آن در کوکی امن (HttpOnly)
const generateToken = (res, userId) => {
  const token = jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: "30d",
  });

  res.cookie("jwt", token, {
    httpOnly: true, // جاوااسکریپت مرورگر به کوکی دسترسی ندارد
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 30 * 24 * 60 * 60 * 1000, // ۳۰ روز
  });
};

export default generateToken;
