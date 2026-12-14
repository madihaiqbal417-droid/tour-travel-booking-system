const express = require("express");
const cors = require("cors");
const path = require("path");
const logger = require("./middleware/logger");
const authRoutes = require("./routes/authRoutes");
const destinationRoutes = require("./routes/destinationRoutes");
const packageRoutes = require("./routes/packageRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const app = express();

app.use(logger);
app.use(cors());
app.use(express.json());

// Makes uploaded images available at /uploads/filename
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api/bookings", bookingRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/destinations", destinationRoutes);
app.use("/api/packages", packageRoutes);
app.use("/api/packages", reviewRoutes);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// 404 middleware: must stay after all routes
app.use((req, res) => {
  res.status(404).send("Route not found");
});

app.listen(3000, () => {
  console.log("Server running on port 3000");
});