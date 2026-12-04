import mongoose from "mongoose";
import asyncHandler from "../middleware/asyncHandler.js";
import Product from "../models/productModel.js";

const escapeRegex = (text) => String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// GET /api/products  -> لیست محصولات با جستجو، فیلتر، مرتب‌سازی و صفحه‌بندی
// پارامترها: keyword, category, brand, minPrice, maxPrice, inStock, onSale, featured, sort, page, pageSize
const getProducts = asyncHandler(async (req, res) => {
  const { keyword, category, brand, minPrice, maxPrice, inStock, onSale, featured, sort } = req.query;

  const filter = {};
  if (keyword) filter.name = { $regex: escapeRegex(keyword), $options: "i" };
  if (category) filter.category = category;
  if (brand) filter.brand = brand;
  if (inStock === "true") filter.countInStock = { $gt: 0 };
  if (onSale === "true") filter.discount = { $gt: 0 };
  if (featured === "true") filter.isFeatured = true;

  const min = Number(minPrice);
  const max = Number(maxPrice);
  if (minPrice && !Number.isNaN(min)) filter.finalPrice = { ...filter.finalPrice, $gte: min };
  if (maxPrice && !Number.isNaN(max)) filter.finalPrice = { ...filter.finalPrice, $lte: max };

  const sortMap = {
    newest: { createdAt: -1 },
    "price-asc": { finalPrice: 1 },
    "price-desc": { finalPrice: -1 },
    rating: { rating: -1, numReviews: -1 },
    popular: { numReviews: -1 },
    discount: { discount: -1 },
  };
  const sortBy = sortMap[sort] || sortMap.newest;

  const pageSize = Math.min(Math.max(Number(req.query.pageSize) || 12, 1), 48);
  const page = Math.max(Number(req.query.page) || 1, 1);

  const total = await Product.countDocuments(filter);
  const products = await Product.find(filter)
    .select("-reviews")
    .sort(sortBy)
    .limit(pageSize)
    .skip(pageSize * (page - 1));

  res.json({ products, page, pages: Math.max(Math.ceil(total / pageSize), 1), total });
});

// GET /api/products/filters -> دسته‌ها و برندها برای فیلتر و منو
const getFilters = asyncHandler(async (req, res) => {
  const [categories, brands, priceRange] = await Promise.all([
    Product.aggregate([{ $group: { _id: "$category", count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
    Product.aggregate([{ $group: { _id: "$brand", count: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
    Product.aggregate([{ $group: { _id: null, max: { $max: "$finalPrice" } } }]),
  ]);

  res.json({
    categories: categories.map((c) => ({ name: c._id, count: c.count })),
    brands: brands.map((b) => ({ name: b._id, count: b.count })),
    maxPrice: priceRange[0]?.max || 0,
  });
});

// GET /api/products/top -> بهترین محصولات از نظر امتیاز
const getTopProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({ numReviews: { $gt: 0 } })
    .select("-reviews")
    .sort({ rating: -1, numReviews: -1 })
    .limit(4);
  res.json(products);
});

// GET /api/products/:id
const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (product) {
    // جدیدترین نظرها اول نمایش داده شوند
    const data = product.toObject();
    data.reviews = [...product.reviews].reverse().map((r) => r.toObject());
    res.json(data);
  } else {
    res.status(404);
    throw new Error("محصول موردنظر پیدا نشد");
  }
});

// تبدیل ورودی فرم ادمین به داده‌ی محصول
const pickProductData = (body) => {
  const data = {};
  ["name", "image", "brand", "category", "description"].forEach((k) => {
    if (body[k] !== undefined) data[k] = String(body[k]).trim();
  });
  if (body.price !== undefined) data.price = Number(body.price);
  if (body.discount !== undefined) data.discount = Number(body.discount) || 0;
  if (body.countInStock !== undefined) data.countInStock = Number(body.countInStock);
  if (body.isFeatured !== undefined) data.isFeatured = Boolean(body.isFeatured);
  if (Array.isArray(body.specs)) {
    data.specs = body.specs
      .filter((s) => s && String(s.key).trim() && String(s.value).trim())
      .map((s) => ({ key: String(s.key).trim(), value: String(s.value).trim() }));
  }
  return data;
};

// POST /api/products (ادمین)
const createProduct = asyncHandler(async (req, res) => {
  const data = pickProductData(req.body);
  const product = await Product.create({ ...data, user: req.user._id });
  res.status(201).json(product);
});

// PUT /api/products/:id (ادمین)
const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error("محصول موردنظر پیدا نشد");
  }
  Object.assign(product, pickProductData(req.body));
  const updated = await product.save();
  res.json(updated);
});

// DELETE /api/products/:id (ادمین)
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error("محصول موردنظر پیدا نشد");
  }
  await Product.deleteOne({ _id: product._id });
  res.json({ message: "محصول حذف شد" });
});

// POST /api/products/:id/reviews -> ثبت نظر و امتیاز (کاربر واردشده؛ هر کاربر یک نظر)
const createProductReview = asyncHandler(async (req, res) => {
  const rating = Number(req.body.rating);
  const comment = String(req.body.comment || "").trim();

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    res.status(400);
    throw new Error("امتیاز باید عددی بین ۱ تا ۵ باشد");
  }
  if (comment.length < 3) {
    res.status(400);
    throw new Error("متن نظر حداقل باید ۳ کاراکتر باشد");
  }

  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error("محصول موردنظر پیدا نشد");
  }

  const already = product.reviews.find((r) => r.user.toString() === req.user._id.toString());
  if (already) {
    res.status(400);
    throw new Error("شما قبلاً برای این محصول نظر ثبت کرده‌اید");
  }

  product.reviews.push({
    user: req.user._id,
    name: `${req.user.firstName} ${req.user.lastName}`,
    rating,
    comment,
  });
  recalcRating(product);
  await product.save();

  res.status(201).json({ message: "نظر شما ثبت شد" });
});

// DELETE /api/products/:id/reviews/:reviewId -> حذف نظر (صاحب نظر یا ادمین)
const deleteProductReview = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error("محصول موردنظر پیدا نشد");
  }
  if (!mongoose.isValidObjectId(req.params.reviewId)) {
    res.status(404);
    throw new Error("نظر موردنظر پیدا نشد");
  }

  const review = product.reviews.id(req.params.reviewId);
  if (!review) {
    res.status(404);
    throw new Error("نظر موردنظر پیدا نشد");
  }
  if (!req.user.isAdmin && review.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("اجازه حذف این نظر را ندارید");
  }

  review.deleteOne();
  recalcRating(product);
  await product.save();
  res.json({ message: "نظر حذف شد" });
});

// میانگین امتیاز و تعداد نظرها را دوباره حساب می‌کند
function recalcRating(product) {
  product.numReviews = product.reviews.length;
  product.rating =
    product.numReviews === 0
      ? 0
      : Math.round((product.reviews.reduce((acc, r) => acc + r.rating, 0) / product.numReviews) * 10) / 10;
}

export {
  getProducts,
  getFilters,
  getTopProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  createProductReview,
  deleteProductReview,
  recalcRating,
};
