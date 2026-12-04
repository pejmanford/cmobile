const notFound = (req, res, next) => {
  const error = new Error(`آدرس پیدا نشد - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || (res.statusCode === 200 ? 500 : res.statusCode);
  let message = err.message;

  if (err.name === "CastError" && err.kind === "ObjectId") {
    statusCode = 404;
    message = "مورد موردنظر پیدا نشد";
  }
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors).map((e) => e.message).join("، ");
  }
  if (err.name === "MulterError") {
    statusCode = 400;
    message = err.code === "LIMIT_FILE_SIZE" ? "حجم تصویر نباید بیشتر از ۳ مگابایت باشد" : err.message;
  }
  // دو ثبت‌نام هم‌زمان با یک ایمیل؛ بررسی قبلی رد شده اما ایندکس یکتا اجازه نداده است
  if (err.code === 11000) {
    statusCode = 400;
    message = "این ایمیل قبلاً استفاده شده است";
  }

  res.status(statusCode).json({
    message,
    stack: process.env.NODE_ENV === "production" ? null : err.stack,
  });
};

export { notFound, errorHandler };
