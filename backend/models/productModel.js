import mongoose from "mongoose";

// نظر کاربران درون هر محصول ذخیره می‌شود
const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, required: true, ref: "User" },
    name: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, trim: true, maxlength: 1000 },
  },
  { timestamps: true }
);

// مشخصات فنی: مثلاً { key: "حافظه", value: "۲۵۶ گیگابایت" }
const specSchema = new mongoose.Schema(
  { key: { type: String, required: true }, value: { type: String, required: true } },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // ایجادکننده (ادمین)
    name: { type: String, required: true, trim: true },
    image: { type: String, required: true },
    brand: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    specs: { type: [specSchema], default: [] },
    reviews: [reviewSchema],
    rating: { type: Number, required: true, default: 0 },
    numReviews: { type: Number, required: true, default: 0 },
    price: { type: Number, required: true, default: 0, min: 0 }, // قیمت اصلی (تومان)
    discount: { type: Number, default: 0, min: 0, max: 90 }, // درصد تخفیف
    finalPrice: { type: Number, default: 0 }, // قیمت نهایی بعد از تخفیف (خودکار محاسبه می‌شود)
    countInStock: { type: Number, required: true, default: 0, min: 0 },
    isFeatured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// قبل از اعتبارسنجی، قیمت نهایی را از روی قیمت و تخفیف حساب کن
productSchema.pre("validate", function (next) {
  this.finalPrice = Math.round((this.price * (100 - (this.discount || 0))) / 100);
  next();
});

const Product = mongoose.model("Product", productSchema);

export default Product;
