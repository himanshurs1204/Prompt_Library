require("dotenv").config();

const express = require("express");
const cors = require("cors");
const promptRoutes = require("./routes/promptRoutes");

const app = express();
const allowedOrigins = (
  process.env.ALLOWED_ORIGINS ||
  "http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

// ----------------------------------------------------
// API bootstrap / middleware configuration
// ----------------------------------------------------
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  }),
);
app.use(express.json({ limit: "2mb" }));

// ----------------------------------------------------
// Public health route for smoke checks and deployment probes
// ----------------------------------------------------
app.get("/api/health", (req, res) => {
  res.json({ ok: true, message: "AI Prompt Library API is running." });
});

// ----------------------------------------------------
// Route registration
// ----------------------------------------------------
app.use("/api/prompts", promptRoutes);

// ----------------------------------------------------
// Global error handler
// ----------------------------------------------------
app.use((error, req, res, next) => {
  if (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal server error." });
  }
  next();
});

module.exports = app;
