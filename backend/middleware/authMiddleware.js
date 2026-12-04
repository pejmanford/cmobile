import jwt from "jsonwebtoken";
import asyncHandler from "./asyncHandler.js";
import User from "../models/userModel.js";

// فقط کاربران واردشده اجازه ادامه دارند
const protect = asyncHandler(async (req, res, next) => {
  const token = req.cookies.jwt;

  if (!token) {
    res.status(401);
    throw new Error("لطفاً ابتدا وارد حساب کاربری شوید");
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.userId).select("-password");
    if (!req.user) throw new Error("user not found");
    next();
  } catch (error) {
    res.status(401);
    throw new Error("نشست شما معتبر نیست؛ دوباره وارد شوید");
  }
});

// فقط مدیران سایت
const admin = (req, res, next) => {
  if (req.user && req.user.isAdmin) {
    next();
  } else {
    res.status(403);
    throw new Error("شما به این بخش دسترسی ندارید");
  }
};

export { protect, admin };
