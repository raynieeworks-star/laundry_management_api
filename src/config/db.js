import dotenv from "dotenv";
dotenv.config({ path: "./config.env" });
import mongoose from "mongoose";

const connectDB = async () => {
  try {
    if (!process.env.DBURL) {
      throw new Error("DBURL is missing from environment variables");
    }

    const conn = await mongoose.connect(process.env.DBURL);

    console.log(
      `MongoDB connected successfully: ${conn.connection.host}`
    );

    return conn;
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
};

export default connectDB;