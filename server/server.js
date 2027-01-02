
const express = require("express");
const cors = require("cors");
const path = require("path");

// Load environment variables from the server folder
require("dotenv").config({
  path: path.join(__dirname, ".env"),
});

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Authentication Routes
app.use("/api/auth", authRoutes);

// Home API
app.get("/", (req, res) => {
  res.send("Welcome to WattWise AI Backend!");
});

// Health check API
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "WattWise AI Backend is running!",
    status: "Online",
  });
});

// Server port
const PORT = process.env.PORT || 5000;

// Start server after MongoDB connection
const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`WattWise AI Backend running on port ${PORT}`);
      console.log("JWT_SECRET available:", Boolean(process.env.JWT_SECRET));
    });
  } catch (error) {
    console.error("Backend startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
