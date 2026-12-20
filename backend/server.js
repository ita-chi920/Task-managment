// Express server entry point. Add your database connection and routes here.

require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");
const errorMiddleware = require("./middleware/errorMiddleware");

const authRoutes = require("./routes/authRoutes");
const taskRoutes = require("./routes/taskRoutes");

const app = express();

// Middleware
const clientOrigins = new Set([
  process.env.CLIENT_URL || "http://localhost:5173",
]);

if (process.env.NODE_ENV !== "production") {
  clientOrigins.add("http://localhost:5173");
  clientOrigins.add("http://127.0.0.1:5173");
}

app.use(cors({
  origin: (origin, callback) => {
    callback(null, !origin || clientOrigins.has(origin));
  },
}));

app.use(express.json());

// Test Route
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Task Management API is running",
  });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);

// Not Found Route
app.use((req, res) => {
  res.status(404).json({
    message: "API endpoint not found",
  });
});

// Error Handler
app.use(errorMiddleware);

// Start Server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
