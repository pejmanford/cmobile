<p align="center">
  <img src="frontend/public/images/logo.png" alt="Cmobile" width="240" />
</p>

# Cmobile – فروشگاه اینترنتی

فروشگاه اینترنتی موبایل، کنسول بازی، دسته و لوازم جانبی گیمینگ؛ فارسی و راست‌چین با طراحی Neumorphism.

React (Vite) + Redux Toolkit + Bootstrap RTL | Node.js + Express | MongoDB (Mongoose)

## امکانات

- **صفحه اصلی:** اسلایدر بنر با عکس واقعی، دسته‌بندی‌ها، تخفیف‌های ویژه، محصولات منتخب، جدیدترین‌ها و کاروسل محصولات پربامتیاز
- **فروشگاه:** جستجو، فیلتر (دسته، برند، محدوده قیمت، موجود، تخفیف‌دار)، مرتب‌سازی و صفحه‌بندی
- **صفحه محصول:** تخفیف، مشخصات فنی، علاقه‌مندی، ثبت نظر و امتیاز (هر کاربر یک نظر) و حذف نظر
- **سبد خرید:** پنل کشویی + صفحه سبد، نوار پیشرفت ارسال رایگان (بالای ۵ میلیون تومان)
- **تسویه‌حساب:** دو مرحله (آدرس تحویل، روش پرداخت) با نمایش مراحل؛ قیمت و موجودی در سرور محاسبه می‌شود
- **سفارش:** پیگیری وضعیت، پرداخت آنلاین (شبیه‌سازی‌شده) یا پرداخت در محل، لغو سفارش
- **حساب کاربری:** ثبت‌نام، ورود (JWT در کوکی HttpOnly)، ویرایش پروفایل، سفارش‌های من، بازیابی رمز عبور
- **پنل مدیریت:** داشبورد (درآمد، نمودار فروش ۷ روز اخیر، موجودی کم)، محصولات (ساخت/ویرایش/حذف/آپلود تصویر)، سفارش‌ها (ثبت تحویل)، کاربران (ویرایش، دسترسی مدیر، حذف)
- **دیتابیس:** seeder برای محصولات و کاربران (و به‌صورت اختیاری چند سفارش نمونه)

## نصب و اجرا

پیش‌نیازها: Node.js 18 یا جدیدتر، MongoDB (محلی یا Atlas).

```bash
# ۱) نصب وابستگی‌ها
npm install
npm install --prefix backend
npm install --prefix frontend

# ۲) فایل تنظیمات backend را از نمونه بسازید و مقادیر را بررسی کنید
cp backend/.env.example backend/.env

# ۳) دیتابیس را با داده‌های نمونه پر کنید (داده‌های قبلی پاک می‌شود)
npm run data:import        # فقط کاربران و محصولات
# یا
npm run data:demo          # + چند سفارش نمونه (برای داشبورد و لیست سفارش‌ها)

# ۴) اجرای هم‌زمان backend و frontend
npm run dev
```

- سایت: http://localhost:5173
- API: http://localhost:5000

### اجرا در دو ترمینال (بدون نصب در ریشه)

```bash
# ترمینال اول
cd backend
npm install
npm run seed
npm run server

# ترمینال دوم
cd frontend
npm install
npm run dev
```

### حساب‌های نمونه (بعد از seed)

| نقش  | ایمیل            | رمز عبور   |
| ---- | ---------------- | ---------- |
| مدیر | admin@cmobile.com | Admin@123  |
| کاربر | ali@example.com  | 123456     |
| کاربر | sara@example.com | 123456     |

## دستورات

| دستور (در ریشه)      | کار                                                     |
| -------------------- | ------------------------------------------------------- |
| `npm run dev`        | اجرای backend (nodemon) و frontend (Vite) با هم         |
| `npm run server`     | فقط backend در حالت توسعه                               |
| `npm run client`     | فقط frontend                                            |
| `npm run build`      | ساخت build فرانت‌اند در `frontend/dist`                 |
| `npm start`          | اجرای backend                                           |
| `npm run data:import`| seed محصولات و کاربران                                  |
| `npm run data:demo`  | seed + سفارش‌های نمونه                                   |
| `npm run data:destroy`| حذف همه‌ی داده‌ها                                        |

همین دستورها در پوشه‌ی `backend` هم وجود دارند (`npm run seed`، `seed:demo`، `seed:destroy`).

## متغیرهای محیطی (`backend/.env`)

| متغیر            | پیش‌فرض                                   | توضیح                                     |
| ---------------- | ----------------------------------------- | ----------------------------------------- |
| `NODE_ENV`       | `development`                             | در `production` سرور build فرانت‌اند را هم سرو می‌کند |
| `PORT`           | `5000`                                    | پورت سرور                                 |
| `MONGO_URI`      | `mongodb://127.0.0.1:27017/cmobile_store` | آدرس MongoDB                              |
| `JWT_SECRET`     | –                                         | کلید امضای توکن؛ قبل از انتشار عوض کنید   |
| `CLIENT_URL`     | `http://localhost:5173`                   | آدرس سایت برای ساخت لینک بازیابی رمز      |
| `TIMEZONE_OFFSET`| `+03:30`                                  | اختیاری؛ منطقه‌ی زمانی نمودار داشبورد      |
| `COOKIE_SECURE`  | در `production`: `true`                   | اختیاری؛ برای اجرا روی `http://IP` بدون HTTPS مقدار `false` بگذارید |

### حالت production

```bash
npm run build
NODE_ENV=production npm start     # سایت و API روی http://localhost:5000
```

در حالت production کوکی ورود فقط روی HTTPS ست می‌شود؛ اگر سایت را بدون دامنه و HTTPS اجرا می‌کنید (مثلاً `http://IP:5000`)، در `.env` مقدار `COOKIE_SECURE=false` بگذارید وگرنه ورود و ثبت‌نام کار نمی‌کند.

## ساختار پروژه

```
.
├── backend/
│   ├── server.js              نقطه شروع سرور (API + سرو فرانت‌اند در production)
│   ├── config/                اتصال MongoDB و خواندن .env
│   ├── models/                User, Product (با نظرها), Order
│   ├── controllers/           منطق محصولات، کاربران، سفارش‌ها
│   ├── routes/                آدرس‌های API
│   ├── middleware/            احراز هویت JWT، دسترسی ادمین، مدیریت خطا
│   ├── utils/                 calcPrices (هزینه ارسال), generateToken
│   ├── data/                  محصولات نمونه و seeder
│   └── uploads/               تصاویر آپلودشده‌ی محصولات
└── frontend/
    ├── public/
    │   ├── images/            لوگو، عکس محصولات (products/) و اسلایدر (hero/)
    │   └── favicon-*.png      آیکون سایت (از روی لوگو ساخته شده)
    └── src/
        ├── components/        Header, Logo, CartDrawer, Product, ProductCarousel, HeroSlider, CheckoutSteps, ...
        ├── screens/           صفحات سایت و پنل مدیریت (screens/admin)
        ├── slices/            Redux: سبد خرید، کاربر، رابط کاربری
        └── hooks/             useCartActions, useSlider, useDocumentTitle
```

## API

| روش   | آدرس                              | دسترسی       | توضیح                        |
| ----- | --------------------------------- | ------------ | ---------------------------- |
| GET   | `/api/products`                   | عمومی        | لیست با جستجو/فیلتر/صفحه‌بندی |
| GET   | `/api/products/filters`           | عمومی        | دسته‌ها و برندها              |
| GET   | `/api/products/top`               | عمومی        | محصولات پربامتیاز             |
| GET   | `/api/products/:id`               | عمومی        | جزئیات محصول با نظرها         |
| POST  | `/api/products`                   | ادمین        | ساخت محصول                    |
| PUT   | `/api/products/:id`               | ادمین        | ویرایش محصول                  |
| DELETE| `/api/products/:id`               | ادمین        | حذف محصول                     |
| POST  | `/api/products/:id/reviews`       | کاربر واردشده | ثبت نظر                       |
| DELETE| `/api/products/:id/reviews/:rid`  | صاحب نظر/ادمین | حذف نظر                     |
| POST  | `/api/users`                      | عمومی        | ثبت‌نام                       |
| POST  | `/api/users/login`                | عمومی        | ورود                          |
| POST  | `/api/users/logout`               | عمومی        | خروج                          |
| GET/PUT | `/api/users/profile`            | کاربر واردشده | مشاهده/ویرایش پروفایل        |
| GET   | `/api/users/wishlist`             | کاربر واردشده | لیست علاقه‌مندی‌ها            |
| POST  | `/api/users/wishlist/:productId`  | کاربر واردشده | افزودن/حذف از علاقه‌مندی‌ها   |
| POST  | `/api/users/forgot-password`      | عمومی        | ساخت لینک بازیابی رمز         |
| PUT   | `/api/users/reset-password/:token`| عمومی        | تعیین رمز جدید                |
| GET   | `/api/users`                      | ادمین        | لیست کاربران                  |
| GET/PUT/DELETE | `/api/users/:id`         | ادمین        | مشاهده/ویرایش/حذف کاربر      |
| POST  | `/api/orders`                     | کاربر واردشده | ثبت سفارش                     |
| GET   | `/api/orders/mine`                | کاربر واردشده | سفارش‌های من                  |
| GET   | `/api/orders`                     | ادمین        | لیست سفارش‌ها (فیلتر وضعیت)   |
| GET   | `/api/orders/stats`               | ادمین        | آمار داشبورد                  |
| GET   | `/api/orders/:id`                 | صاحب سفارش/ادمین | جزئیات سفارش              |
| PUT   | `/api/orders/:id/pay`             | صاحب سفارش/ادمین | پرداخت (شبیه‌سازی‌شده)     |
| PUT   | `/api/orders/:id/deliver`         | ادمین        | ثبت تحویل                     |
| PUT   | `/api/orders/:id/cancel`          | صاحب سفارش/ادمین | لغو سفارش                 |
| POST  | `/api/upload`                     | ادمین        | آپلود تصویر (JPG/PNG/WEBP)    |

## نکات مهم

- **پرداخت آنلاین شبیه‌سازی‌شده است** و به درگاه بانکی واقعی وصل نیست؛ مبلغی کم نمی‌شود.
- عکس محصولات نمونه و اسلایدر، عکس‌های آزاد (نمونه) هستند؛ منبع هر عکس در [IMAGE-CREDITS.md](IMAGE-CREDITS.md) آمده است.
- بازیابی رمز عبور ایمیل نمی‌فرستد؛ لینک در کنسول سرور چاپ می‌شود (در حالت توسعه روی خود صفحه هم نمایش داده می‌شود).
- قیمت‌ها و موجودی همیشه در سرور محاسبه و بررسی می‌شوند؛ کم‌شدن موجودی اتمیک است و در صورت خطا برگشت داده می‌شود.
- تصاویر آپلودشده در `backend/uploads` ذخیره می‌شوند و در گیت tracking نمی‌شوند.
- قبل از انتشار واقعی: `JWT_SECRET` را عوض کنید و `NODE_ENV=production` بگذارید؛ بهتر است سایت پشت HTTPS باشد (بدون HTTPS برای کارکرد ورود `COOKIE_SECURE=false` لازم است).

## رفع خطاهای رایج

- **`npm install` با خطای 404 برای یک بسته**: اگر از mirror داخلی استفاده می‌کنید و نسخه‌ی بسته هنوز در mirror نیست، با registry رسمی نصب کنید: `npm install --registry=https://registry.npmjs.org`
- **`MongoDB connection error`**: MongoDB باید روشن باشد و `MONGO_URI` در `backend/.env` درست باشد.
- **صفحه خالی یا «محصولی پیدا نشد»**: هنوز seed اجرا نشده؛ `npm run data:import` را بزنید.
- **عکس‌های قدیمی (شکل‌های ساده) محصولات دیده می‌شود**: مسیر عکس در دیتابیس ذخیره می‌شود؛ اگر دیتابیس را قبل از افزودن عکس‌های واقعی seed کرده‌اید، یک بار دیگر `npm run data:import` (یا `data:demo`) را بزنید.

## تصاویر و لوگو

- لوگو و فایل‌های favicon در `frontend/public` مخصوص همین پروژه‌اند.
- عکس محصولات نمونه و اسلایدر از [Pexels](https://www.pexels.com/license/) و [Unsplash](https://unsplash.com/license) هستند (استفاده رایگان، الزامی به ذکر منبع ندارند)؛ فهرست عکس‌ها به‌همراه نام عکاس و لینک هر عکس در [IMAGE-CREDITS.md](IMAGE-CREDITS.md) آمده است.
