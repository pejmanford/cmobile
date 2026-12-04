import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import crypto from "crypto";
import express from "express";
import multer from "multer";
import { protect, admin } from "../middleware/authMiddleware.js";

const router = express.Router();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadDir = path.join(__dirname, "..", "uploads");
fs.mkdirSync(uploadDir, { recursive: true });

const allowed = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" };

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    // نام تصادفی برای فایل (پسوند از روی نوع واقعی فایل)
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${allowed[file.mimetype]}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 3 * 1024 * 1024 }, // حداکثر ۳ مگابایت
  fileFilter: (req, file, cb) => {
    if (allowed[file.mimetype]) return cb(null, true);
    const error = new Error("فقط تصاویر JPG، PNG و WEBP مجاز هستند");
    error.statusCode = 400;
    cb(error);
  },
});

// POST /api/upload  (فقط ادمین)  فیلد فرم: image
router.post("/", protect, admin, upload.single("image"), (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error("فایلی ارسال نشده است");
  }
  res.status(201).json({ image: `/uploads/${req.file.filename}` });
});

export default router;
