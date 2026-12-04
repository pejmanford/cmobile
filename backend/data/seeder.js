import "../config/loadEnv.js";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import User from "../models/userModel.js";
import Product from "../models/productModel.js";
import Order from "../models/orderModel.js";
import products from "./products.js";
import { recalcRating } from "../controllers/productController.js";
import { calcPrices } from "../utils/calcPrices.js";

await connectDB();

// زمان «daysAgo روز پیش، ساعت hour»؛ هرگز در آینده نمی‌افتد
const at = (daysAgo, hour = 10) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, 0, 0, 0);
  return d > new Date() ? new Date(Date.now() - 30 * 60000) : d;
};

const minutesLater = (date, minutes) => new Date(date.getTime() + minutes * 60000);

// چند سفارش نمونه با وضعیت‌های مختلف، برای اینکه داشبورد و لیست سفارش‌ها خالی نباشند
// (npm run seed:demo). موجودی محصولات به همان اندازه کم می‌شود؛ سفارش لغوشده موجودی را عوض نمی‌کند
const sampleOrders = [
  { user: "ali", daysAgo: 6, paymentMethod: "online", isPaid: true, isDelivered: true, items: ["DualShock 4", "God of War"] },
  { user: "sara", daysAgo: 5, paymentMethod: "online", isPaid: true, isDelivered: true, items: ["Redmi Note 13"] },
  { user: "ali", daysAgo: 4, paymentMethod: "cod", isPaid: true, isDelivered: true, items: ["شارژر سریع", "پاوربانک"] },
  { user: "sara", daysAgo: 3, paymentMethod: "online", isPaid: false, isCancelled: true, items: ["Xbox Series S"] },
  { user: "ali", daysAgo: 2, paymentMethod: "online", isPaid: true, items: ["هدست گیمینگ"] },
  { user: "sara", daysAgo: 1, paymentMethod: "online", isPaid: true, items: ["Galaxy A55", "کیبورد مکانیکی"] },
  { user: "ali", daysAgo: 0, paymentMethod: "cod", items: ["DualSense"] },
];

const sampleAddresses = {
  ali: { fullName: "علی رضایی", phone: "09121111111", city: "تهران", postalCode: "1234567890", address: "تهران، خیابان ولیعصر، کوچه نسترن، پلاک ۱۰، واحد ۳" },
  sara: { fullName: "سارا احمدی", phone: "09122222222", city: "اصفهان", postalCode: "9876543210", address: "اصفهان، خیابان چهارباغ، کوچه گل‌ها، پلاک ۲۵" },
};

const createDemoOrders = async (users, createdProducts) => {
  const orders = sampleOrders.map((sample, i) => {
    const createdAt = at(sample.daysAgo);
    const deliveredAt = sample.isDelivered ? minutesLater(createdAt, 24 * 60) : undefined;
    // پرداخت آنلاین چند دقیقه بعد از ثبت انجام می‌شود؛ پرداخت در محل هنگام تحویل
    const paidAt = !sample.isPaid ? undefined : sample.paymentMethod === "cod" ? deliveredAt : minutesLater(createdAt, 5);
    const cancelledAt = sample.isCancelled ? minutesLater(createdAt, 180) : undefined;

    const orderItems = sample.items.map((text) => {
      const product = createdProducts.find((p) => p.name.includes(text));
      if (!product) throw new Error(`محصول نمونه پیدا نشد: ${text}`);
      return { name: product.name, qty: 1, image: product.image, price: product.finalPrice, product: product._id };
    });

    return {
      user: users[sample.user]._id,
      orderItems,
      shippingAddress: sampleAddresses[sample.user],
      paymentMethod: sample.paymentMethod,
      paymentResult: paidAt ? { id: `DEMO-${String(i + 1).padStart(4, "0")}`, status: "COMPLETED" } : undefined,
      ...calcPrices(orderItems.reduce((acc, item) => acc + item.price * item.qty, 0)),
      isPaid: Boolean(paidAt),
      paidAt,
      isDelivered: Boolean(deliveredAt),
      deliveredAt,
      isCancelled: Boolean(sample.isCancelled),
      cancelledAt,
      createdAt,
      updatedAt: cancelledAt || deliveredAt || paidAt || createdAt,
    };
  });

  // timestamps خاموش می‌شود تا تاریخ سفارش‌های نمونه به روزهای گذشته برگردد
  await Order.insertMany(orders, { timestamps: false });

  const sold = new Map();
  orders
    .filter((o) => !o.isCancelled)
    .forEach((o) => o.orderItems.forEach((item) => sold.set(String(item.product), (sold.get(String(item.product)) || 0) + item.qty)));
  await Promise.all([...sold].map(([id, qty]) => Product.updateOne({ _id: id }, { $inc: { countInStock: -qty } })));

  return orders.length;
};

const importData = async ({ demo = false } = {}) => {
  try {
    await Order.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();

    // با create رمز عبور هش می‌شود (insertMany هش نمی‌کند)
    const admin = await User.create({
      firstName: "مدیر",
      lastName: "فروشگاه",
      phone: "09120000000",
      email: "admin@cmobile.com",
      password: "Admin@123",
      isAdmin: true,
    });
    const ali = await User.create({
      firstName: "علی",
      lastName: "رضایی",
      phone: "09121111111",
      email: "ali@example.com",
      password: "123456",
    });
    const sara = await User.create({
      firstName: "سارا",
      lastName: "احمدی",
      phone: "09122222222",
      email: "sara@example.com",
      password: "123456",
    });
    const reviewers = { ali, sara };

    const createdProducts = [];
    for (const item of products) {
      const { sampleReviews = [], ...data } = item;
      const product = new Product({ ...data, user: admin._id });

      sampleReviews.forEach((r) => {
        const u = reviewers[r.by];
        product.reviews.push({
          user: u._id,
          name: `${u.firstName} ${u.lastName}`,
          rating: r.rating,
          comment: r.comment,
        });
      });
      recalcRating(product);
      await product.save();
      createdProducts.push(product);
    }

    console.log("✔ داده‌های نمونه اضافه شد");
    if (demo) console.log(`  ${await createDemoOrders({ ali, sara }, createdProducts)} سفارش نمونه هم اضافه شد`);
    console.log("  مدیر:  admin@cmobile.com  |  رمز: Admin@123");
    console.log("  کاربر: ali@example.com    |  رمز: 123456");
  } catch (error) {
    console.error(`خطا: ${error.message}`);
    process.exitCode = 1;
  }
};

const destroyData = async () => {
  try {
    await Order.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();
    console.log("✔ همه داده‌ها حذف شدند");
  } catch (error) {
    console.error(`خطا: ${error.message}`);
    process.exitCode = 1;
  }
};

// npm run seed         -> ساخت کاربران و محصولات نمونه (داده‌های قبلی پاک می‌شود)
// npm run seed:demo    -> مثل seed ولی با چند سفارش نمونه (برای داشبورد و لیست سفارش‌ها)
// npm run seed:destroy -> حذف همه داده‌ها
if (process.argv.includes("-d")) {
  await destroyData();
} else {
  await importData({ demo: process.argv.includes("--demo") });
}

await mongoose.disconnect();
