const express = require("express");
const cors = require("cors");
const logger = require("./middleware/logger");
const authRoutes = require("./routes/authRoutes");
const packageRoutes = require("./routes/packageRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const app = express();

app.use(logger);
app.use(cors());
app.use(express.json());
app.use("/api/bookings", bookingRoutes);

app.use("/api/auth", authRoutes);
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