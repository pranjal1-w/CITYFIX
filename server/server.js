require("dotenv").config();

const path = require("path");
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");

const connectDB = require("./config/db");
const apiRoutes = require("./routes");

const app = express();
const PORT = process.env.PORT || 5000;

// --- Middleware ---
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

// --- Routes ---
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/api", apiRoutes);

app.get("/", (req, res) => {
  res.send("CityFix API is running. Try GET /api/health");
});

// --- 404 handler ---
app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
});

// --- Global error handler ---
app.use((err, req, res, next) => {
  console.error(err.stack);

  // Multer throws for oversized files (LIMIT_FILE_SIZE) or the custom
  // fileFilter rejection in upload.middleware.js — both are client mistakes, not server faults.
  if (err.name === "MulterError" || /image/i.test(err.message || "")) {
    return res.status(400).json({ message: err.message });
  }

  const status = err.status || 500;
  res.status(status).json({
    message: status < 500 ? err.message : "Something went wrong on the server",
  });
});

// --- Start server after DB connects ---
const start = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`CityFix API listening on http://localhost:${PORT}`);
  });
};

start();
