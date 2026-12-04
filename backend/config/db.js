import mongoose from "mongoose";

// اتصال به MongoDB با آدرسی که در فایل .env نوشته‌ایم
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1); // اگر دیتابیس وصل نشد برنامه را متوقف کن
  }
};

export default connectDB;
