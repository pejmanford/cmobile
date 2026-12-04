import mongoose from "mongoose";
import asyncHandler from "../middleware/asyncHandler.js";
import Order from "../models/orderModel.js";
import Product from "../models/productModel.js";
import User from "../models/userModel.js";
import { calcPrices } from "../utils/calcPrices.js";

const phoneRegex = /^09\d{9}$/;
const postalRegex = /^\d{10}$/;

// POST /api/orders -> ثبت سفارش
// قیمت‌ها و موجودی از روی دیتابیس محاسبه می‌شوند، نه از روی اطلاعات ارسالی مرورگر
const addOrderItems = asyncHandler(async (req, res) => {
  const { orderItems, shippingAddress, paymentMethod } = req.body;

  if (!Array.isArray(orderItems) || orderItems.length === 0) {
    res.status(400);
    throw new Error("سبد خرید خالی است");
  }
  if (!["online", "cod"].includes(paymentMethod)) {
    res.status(400);
    throw new Error("روش پرداخت نامعتبر است");
  }

  const a = shippingAddress || {};
  const address = {
    fullName: String(a.fullName || "").trim(),
    phone: String(a.phone || "").trim(),
    city: String(a.city || "").trim(),
    address: String(a.address || "").trim(),
    postalCode: String(a.postalCode || "").trim(),
  };
  if (!address.fullName || !address.city || address.address.length < 8) {
    res.status(400);
    throw new Error("اطلاعات آدرس کامل نیست");
  }
  if (!phoneRegex.test(address.phone)) {
    res.status(400);
    throw new Error("شماره تلفن گیرنده باید به شکل 09123456789 باشد");
  }
  if (!postalRegex.test(address.postalCode)) {
    res.status(400);
    throw new Error("کد پستی باید ۱۰ رقم باشد");
  }

  // ادغام آیتم‌های تکراری و بررسی ورودی‌ها
  const wanted = new Map();
  for (const item of orderItems) {
    const id = String(item._id || item.product || "");
    const qty = Number(item.qty);
    if (!mongoose.isValidObjectId(id) || !Number.isInteger(qty) || qty < 1) {
      res.status(400);
      throw new Error("اطلاعات سبد خرید نامعتبر است");
    }
    wanted.set(id, (wanted.get(id) || 0) + qty);
  }

  const products = await Product.find({ _id: { $in: [...wanted.keys()] } });
  if (products.length !== wanted.size) {
    res.status(400);
    throw new Error("یکی از محصولات سبد خرید دیگر در فروشگاه موجود نیست");
  }

  // کم کردن موجودی (اتمیک)؛ اگر مشکلی پیش آمد، موجودی‌های کم‌شده برگردانده می‌شوند
  const reserved = [];
  try {
    const items = [];
    for (const p of products) {
      const qty = wanted.get(p._id.toString());
      const updated = await Product.findOneAndUpdate(
        { _id: p._id, countInStock: { $gte: qty } },
        { $inc: { countInStock: -qty } }
      );
      if (!updated) {
        res.status(400);
        throw new Error(`موجودی «${p.name}» کافی نیست`);
      }
      reserved.push({ id: p._id, qty });
      items.push({ name: p.name, qty, image: p.image, price: p.finalPrice, product: p._id });
    }

    const prices = calcPrices(items.reduce((acc, i) => acc + i.price * i.qty, 0));

    const order = await Order.create({
      user: req.user._id,
      orderItems: items,
      shippingAddress: address,
      paymentMethod,
      ...prices,
    });

    res.status(201).json(order);
  } catch (error) {
    await Promise.all(
      reserved.map((r) => Product.updateOne({ _id: r.id }, { $inc: { countInStock: r.qty } }))
    );
    throw error;
  }
});

// GET /api/orders/mine
const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(orders);
});

// GET /api/orders/:id (صاحب سفارش یا ادمین)
const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate("user", "firstName lastName email phone");

  if (!order) {
    res.status(404);
    throw new Error("سفارش پیدا نشد");
  }
  if (!req.user.isAdmin && order.user._id.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("شما به این سفارش دسترسی ندارید");
  }
  res.json(order);
});

// PUT /api/orders/:id/pay
// توجه: این یک پرداخت شبیه‌سازی‌شده است و به درگاه بانکی واقعی وصل نیست
const payOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error("سفارش پیدا نشد");
  }

  const isOwner = order.user.toString() === req.user._id.toString();
  if (!isOwner && !req.user.isAdmin) {
    res.status(403);
    throw new Error("شما به این سفارش دسترسی ندارید");
  }
  if (order.isCancelled) {
    res.status(400);
    throw new Error("این سفارش لغو شده است");
  }
  if (order.isPaid) {
    res.status(400);
    throw new Error("این سفارش قبلاً پرداخت شده است");
  }
  if (order.paymentMethod !== "online" && !req.user.isAdmin) {
    res.status(400);
    throw new Error("این سفارش به صورت پرداخت در محل ثبت شده است");
  }

  order.isPaid = true;
  order.paidAt = Date.now();
  order.paymentResult = {
    id: `SIM-${Date.now().toString(36).toUpperCase()}`,
    status: "COMPLETED",
  };
  res.json(await order.save());
});

// PUT /api/orders/:id/deliver (ادمین)
const deliverOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error("سفارش پیدا نشد");
  }
  if (order.isCancelled) {
    res.status(400);
    throw new Error("این سفارش لغو شده است");
  }
  if (order.paymentMethod === "online" && !order.isPaid) {
    res.status(400);
    throw new Error("سفارش آنلاین قبل از پرداخت قابل ارسال نیست");
  }

  order.isDelivered = true;
  order.deliveredAt = Date.now();
  if (!order.isPaid) {
    // پرداخت در محل: هنگام تحویل پرداخت شده حساب می‌شود
    order.isPaid = true;
    order.paidAt = Date.now();
  }
  res.json(await order.save());
});

// PUT /api/orders/:id/cancel
// کاربر فقط سفارش پرداخت‌نشده را لغو می‌کند؛ ادمین هر سفارش ارسال‌نشده‌ای را
const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error("سفارش پیدا نشد");
  }

  const isOwner = order.user.toString() === req.user._id.toString();
  if (!isOwner && !req.user.isAdmin) {
    res.status(403);
    throw new Error("شما به این سفارش دسترسی ندارید");
  }
  if (order.isCancelled) {
    res.status(400);
    throw new Error("این سفارش قبلاً لغو شده است");
  }
  if (order.isDelivered) {
    res.status(400);
    throw new Error("سفارش تحویل‌شده قابل لغو نیست");
  }
  if (order.isPaid && !req.user.isAdmin) {
    res.status(400);
    throw new Error("سفارش پرداخت‌شده را فقط پشتیبانی می‌تواند لغو کند");
  }

  order.isCancelled = true;
  order.cancelledAt = Date.now();
  await order.save();

  // موجودی محصولات به انبار برمی‌گردد
  await Promise.all(
    order.orderItems.map((i) => Product.updateOne({ _id: i.product }, { $inc: { countInStock: i.qty } }))
  );

  res.json(order);
});

// GET /api/orders?status=active|delivered|cancelled&page=1 (ادمین)
const getOrders = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status === "cancelled") filter.isCancelled = true;
  if (req.query.status === "delivered") filter.isDelivered = true;
  if (req.query.status === "active") {
    filter.isCancelled = false;
    filter.isDelivered = false;
  }

  const pageSize = 15;
  const page = Math.max(Number(req.query.page) || 1, 1);
  const total = await Order.countDocuments(filter);
  const orders = await Order.find(filter)
    .populate("user", "firstName lastName")
    .sort({ createdAt: -1 })
    .limit(pageSize)
    .skip(pageSize * (page - 1));

  res.json({ orders, page, pages: Math.max(Math.ceil(total / pageSize), 1), total });
});

// روزهای نمودار داشبورد به وقت ایران گروه‌بندی می‌شوند (نه UTC) تا با برچسب روزها یکی باشد
const STATS_TIMEZONE = process.env.TIMEZONE_OFFSET || "+03:30";

// تبدیل "+03:30" یا "-05:00" به دقیقه
const timezoneOffsetMinutes = (timezone) => {
  const match = /^([+-])(\d{2}):(\d{2})$/.exec(timezone);
  if (!match) return 0;
  const minutes = Number(match[2]) * 60 + Number(match[3]);
  return match[1] === "-" ? -minutes : minutes;
};

// GET /api/orders/stats (ادمین) -> آمار داشبورد
const getStats = asyncHandler(async (req, res) => {
  // برای کار با «روز محلی»، زمان را به اندازه‌ی اختلاف ساعت جلو می‌بریم و با توابع UTC روی آن کار می‌کنیم
  const offsetMs = timezoneOffsetMinutes(STATS_TIMEZONE) * 60000;
  const today = new Date(Date.now() + offsetMs);
  today.setUTCHours(0, 0, 0, 0); // ابتدای امروز
  const firstDay = new Date(today);
  firstDay.setUTCDate(today.getUTCDate() - 6); // شش روز پیش
  const weekStart = new Date(firstDay.getTime() - offsetMs); // همان لحظه در زمان واقعی

  const [usersCount, productsCount, ordersCount, revenue, activeOrders, lowStock, recentOrders, daily] =
    await Promise.all([
      User.countDocuments(),
      Product.countDocuments(),
      Order.countDocuments(),
      Order.aggregate([
        { $match: { isPaid: true, isCancelled: false } },
        { $group: { _id: null, total: { $sum: "$totalPrice" } } },
      ]),
      Order.countDocuments({ isCancelled: false, isDelivered: false }),
      Product.find({ countInStock: { $lte: 3 } }).select("name countInStock image").sort({ countInStock: 1 }).limit(6),
      Order.find().populate("user", "firstName lastName").sort({ createdAt: -1 }).limit(5),
      Order.aggregate([
        { $match: { isPaid: true, isCancelled: false, paidAt: { $gte: weekStart } } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$paidAt", timezone: STATS_TIMEZONE } },
            total: { $sum: "$totalPrice" },
          },
        },
      ]),
    ]);

  // ۷ روز اخیر (روزهای بدون فروش هم با مقدار صفر)
  const byDay = new Map(daily.map((d) => [d._id, d.total]));
  const last7Days = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(firstDay);
    d.setUTCDate(firstDay.getUTCDate() + i);
    const key = d.toISOString().slice(0, 10);
    // ظهر UTC همان روز فرستاده می‌شود تا نام روز در هر منطقه‌ی زمانی درست نمایش داده شود
    const date = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 12));
    last7Days.push({ date, total: byDay.get(key) || 0 });
  }

  res.json({
    usersCount,
    productsCount,
    ordersCount,
    revenue: revenue[0]?.total || 0,
    activeOrders,
    lowStock,
    recentOrders,
    last7Days,
  });
});

export {
  addOrderItems,
  getMyOrders,
  getOrderById,
  payOrder,
  deliverOrder,
  cancelOrder,
  getOrders,
  getStats,
};
