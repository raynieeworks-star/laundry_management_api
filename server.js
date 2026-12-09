import dotenv from "dotenv";
import app from "./app.js";
import connectDB from "./src/config/db.js";

// Load environment variables
dotenv.config({ path: "./config.env" });

// Server configuration
const PORT = process.env.PORT || 5000;

// Connect database before starting server
const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Laundry API running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();