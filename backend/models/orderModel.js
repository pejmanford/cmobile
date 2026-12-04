import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, required: true, ref: "User" },
    orderItems: [
      {
        name: { type: String, required: true },
        qty: { type: Number, required: true },
        image: { type: String, required: true },
        price: { type: Number, required: true }, // قیمت واحد نهایی در لحظه خرید
        product: { type: mongoose.Schema.Types.ObjectId, required: true, ref: "Product" },
      },
    ],
    shippingAddress: {
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      city: { type: String, required: true },
      address: { type: String, required: true },
      postalCode: { type: String, required: true },
    },
    paymentMethod: { type: String, required: true, enum: ["online", "cod"] },
    paymentResult: { id: String, status: String },
    itemsPrice: { type: Number, required: true, default: 0 },
    shippingPrice: { type: Number, required: true, default: 0 },
    totalPrice: { type: Number, required: true, default: 0 },
    isPaid: { type: Boolean, required: true, default: false },
    paidAt: { type: Date },
    isDelivered: { type: Boolean, required: true, default: false },
    deliveredAt: { type: Date },
    isCancelled: { type: Boolean, required: true, default: false },
    cancelledAt: { type: Date },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// وضعیت کلی سفارش برای نمایش در سایت
orderSchema.virtual("status").get(function () {
  if (this.isCancelled) return "cancelled";
  if (this.isDelivered) return "delivered";
  if (this.isPaid || this.paymentMethod === "cod") return "processing";
  return "pending";
});

const Order = mongoose.model("Order", orderSchema);

export default Order;
