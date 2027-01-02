
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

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
  await connectDB();

  app.listen(PORT, () => {
    console.log(`WattWise AI Backend running on port ${PORT}`);
  });
};

startServer();
