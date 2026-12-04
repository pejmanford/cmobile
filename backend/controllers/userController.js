import crypto from "crypto";
import mongoose from "mongoose";
import asyncHandler from "../middleware/asyncHandler.js";
import User from "../models/userModel.js";
import Product from "../models/productModel.js";
import generateToken from "../utils/generateToken.js";

const phoneRegex = /^09\d{9}$/;
const emailRegex = /^\S+@\S+\.\S+$/;

// داده‌ای که به فرانت‌اند برمی‌گردد (بدون رمز عبور)
const userResponse = (user) => ({
  _id: user._id,
  firstName: user.firstName,
  lastName: user.lastName,
  phone: user.phone,
  email: user.email,
  isAdmin: user.isAdmin,
  wishlist: (user.wishlist || []).map((id) => id.toString()),
});

// POST /api/users -> ثبت‌نام
const registerUser = asyncHandler(async (req, res) => {
  const { firstName, lastName, phone, email, password } = req.body;

  if (!firstName || !lastName || !phone || !email || !password) {
    res.status(400);
    throw new Error("همه فیلدها الزامی هستند");
  }
  if (!phoneRegex.test(phone)) {
    res.status(400);
    throw new Error("شماره تلفن باید به شکل 09123456789 باشد");
  }
  if (!emailRegex.test(email)) {
    res.status(400);
    throw new Error("ایمیل معتبر نیست");
  }
  if (password.length < 6) {
    res.status(400);
    throw new Error("رمز عبور باید حداقل ۶ کاراکتر باشد");
  }

  const normalizedEmail = String(email).toLowerCase();
  const userExists = await User.findOne({ email: normalizedEmail });
  if (userExists) {
    res.status(400);
    throw new Error("با این ایمیل قبلاً ثبت‌نام شده است");
  }

  const user = await User.create({ firstName, lastName, phone, email: normalizedEmail, password });

  generateToken(res, user._id);
  res.status(201).json(userResponse(user));
});

// POST /api/users/login -> ورود
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: String(email || "").toLowerCase() });

  if (user && (await user.matchPassword(password || ""))) {
    generateToken(res, user._id);
    res.json(userResponse(user));
  } else {
    res.status(401);
    throw new Error("ایمیل یا رمز عبور اشتباه است");
  }
});

// POST /api/users/logout -> خروج
const logoutUser = asyncHandler(async (req, res) => {
  res.cookie("jwt", "", { httpOnly: true, expires: new Date(0) });
  res.json({ message: "با موفقیت خارج شدید" });
});

// GET /api/users/profile
const getUserProfile = asyncHandler(async (req, res) => {
  res.json(userResponse(req.user));
});

// PUT /api/users/profile
const updateUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(404);
    throw new Error("کاربر پیدا نشد");
  }

  const { firstName, lastName, phone, email, password } = req.body;

  if (phone && !phoneRegex.test(phone)) {
    res.status(400);
    throw new Error("شماره تلفن باید به شکل 09123456789 باشد");
  }
  if (password && password.length < 6) {
    res.status(400);
    throw new Error("رمز عبور باید حداقل ۶ کاراکتر باشد");
  }
  if (email && !emailRegex.test(email)) {
    res.status(400);
    throw new Error("ایمیل معتبر نیست");
  }
  if (email && email.toLowerCase() !== user.email) {
    const taken = await User.findOne({ email: String(email).toLowerCase() });
    if (taken) {
      res.status(400);
      throw new Error("این ایمیل قبلاً استفاده شده است");
    }
  }

  user.firstName = firstName || user.firstName;
  user.lastName = lastName || user.lastName;
  user.phone = phone || user.phone;
  user.email = email || user.email;
  if (password) user.password = password;

  const updated = await user.save();
  res.json(userResponse(updated));
});

// ---------- علاقه‌مندی‌ها ----------

// GET /api/users/wishlist -> محصولات علاقه‌مندی
const getWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: "wishlist",
    select: "-reviews",
  });
  res.json(user.wishlist.filter(Boolean));
});

// POST /api/users/wishlist/:productId -> افزودن یا حذف (toggle)
const toggleWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  if (!mongoose.isValidObjectId(productId) || !(await Product.exists({ _id: productId }))) {
    res.status(404);
    throw new Error("محصول موردنظر پیدا نشد");
  }

  const user = await User.findById(req.user._id);
  const exists = user.wishlist.some((id) => id.toString() === productId);
  if (exists) {
    user.wishlist = user.wishlist.filter((id) => id.toString() !== productId);
  } else {
    user.wishlist.push(productId);
  }
  await user.save();
  res.json(userResponse(user));
});

// ---------- بازیابی رمز عبور ----------

// POST /api/users/forgot-password
// ایمیل واقعی ارسال نمی‌شود؛ لینک بازیابی در کنسول سرور چاپ می‌شود
// (در حالت توسعه برای راحتی در پاسخ هم برگردانده می‌شود)
const forgotPassword = asyncHandler(async (req, res) => {
  const email = String(req.body.email || "").toLowerCase();
  const user = await User.findOne({ email });

  const response = {
    message: "اگر این ایمیل در سایت ثبت شده باشد، لینک بازیابی رمز عبور برای آن ساخته می‌شود",
  };

  if (user) {
    const token = crypto.randomBytes(32).toString("hex");
    user.resetPasswordToken = crypto.createHash("sha256").update(token).digest("hex");
    user.resetPasswordExpire = Date.now() + 60 * 60 * 1000; // یک ساعت
    await user.save();

    const link = `${process.env.CLIENT_URL || "http://localhost:5173"}/reset-password/${token}`;
    console.log(`[بازیابی رمز عبور] ${email}: ${link}`);
    if (process.env.NODE_ENV !== "production") response.devResetLink = link;
  }

  res.json(response);
});

// PUT /api/users/reset-password/:token
const resetPassword = asyncHandler(async (req, res) => {
  const { password } = req.body;
  if (!password || password.length < 6) {
    res.status(400);
    throw new Error("رمز عبور باید حداقل ۶ کاراکتر باشد");
  }

  const hashed = crypto.createHash("sha256").update(req.params.token).digest("hex");
  const user = await User.findOne({
    resetPasswordToken: hashed,
    resetPasswordExpire: { $gt: Date.now() },
  });

  if (!user) {
    res.status(400);
    throw new Error("لینک بازیابی نامعتبر است یا منقضی شده است");
  }

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  res.json({ message: "رمز عبور با موفقیت تغییر کرد. اکنون می‌توانید وارد شوید" });
});

// ---------- مدیریت کاربران (ادمین) ----------

// GET /api/users
const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find({}).select("-password -resetPasswordToken -resetPasswordExpire").sort({ createdAt: -1 });
  res.json(users);
});

// GET /api/users/:id
const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select("-password -resetPasswordToken -resetPasswordExpire");
  if (!user) {
    res.status(404);
    throw new Error("کاربر پیدا نشد");
  }
  res.json(user);
});

// PUT /api/users/:id
const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error("کاربر پیدا نشد");
  }

  const { firstName, lastName, phone, email, isAdmin } = req.body;
  if (phone && !phoneRegex.test(phone)) {
    res.status(400);
    throw new Error("شماره تلفن باید به شکل 09123456789 باشد");
  }
  if (email && !emailRegex.test(email)) {
    res.status(400);
    throw new Error("ایمیل معتبر نیست");
  }
  if (email && String(email).toLowerCase() !== user.email && (await User.findOne({ email: String(email).toLowerCase() }))) {
    res.status(400);
    throw new Error("این ایمیل قبلاً استفاده شده است");
  }
  if (isAdmin === false && user._id.equals(req.user._id)) {
    res.status(400);
    throw new Error("نمی‌توانید دسترسی مدیریت خودتان را بردارید");
  }

  user.firstName = firstName || user.firstName;
  user.lastName = lastName || user.lastName;
  user.phone = phone || user.phone;
  user.email = email || user.email;
  if (isAdmin !== undefined) user.isAdmin = Boolean(isAdmin);

  const updated = await user.save();
  res.json({
    _id: updated._id,
    firstName: updated.firstName,
    lastName: updated.lastName,
    phone: updated.phone,
    email: updated.email,
    isAdmin: updated.isAdmin,
  });
});

// DELETE /api/users/:id
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error("کاربر پیدا نشد");
  }
  if (user.isAdmin) {
    res.status(400);
    throw new Error("حساب مدیر را نمی‌توان حذف کرد");
  }
  await User.deleteOne({ _id: user._id });
  res.json({ message: "کاربر حذف شد" });
});

export {
  registerUser,
  loginUser,
  logoutUser,
  getUserProfile,
  updateUserProfile,
  getWishlist,
  toggleWishlist,
  forgotPassword,
  resetPassword,
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
};
