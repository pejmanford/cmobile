import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

// فایل .env همیشه از پوشه‌ی backend خوانده می‌شود؛ مهم نیست سرور از کدام پوشه اجرا شود
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, "..", ".env") });
