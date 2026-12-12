import dotenv from "dotenv";
dotenv.config({ path: "./config.env" });
import mongoose from "mongoose";
import Admin from "../models/Admin.js";

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.DBURL);

    const existingAdmin = await Admin.findOne({
      email: "admin@example.com",
    });

    if (existingAdmin) {
      console.log("Administrator already exists.");
      return;
    }

    await Admin.create({
      name: "Laundry Administrator",
      email: "admin@example.com",
      password: "ChangeThisPassword123",
    });

    console.log("Administrator created successfully.");
  } catch (error) {
    console.error("Admin creation failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();