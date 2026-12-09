import express from "express";
import cors from "cors";
import morgan from "morgan";

// Import routes here when they are ready

const app = express();

// Middleware
app.use(cors());

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

app.use(morgan("dev"));

// API health check
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Laundry API is running successfully",
  });
});

// API routes will be registered here

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`,
  });
});

// Global error handler
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;

  res.status(statusCode).json({
    success: false,
    message: err.message || "Internal server error",
    errors: err.errors || [],
  });
});

export default app;