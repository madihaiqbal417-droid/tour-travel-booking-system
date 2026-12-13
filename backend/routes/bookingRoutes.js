const express = require("express");
const router = express.Router();
const {
  createBooking,
  getMyBookings,
  cancelBooking,
  confirmBooking,
  getAllBookings
} = require("../controllers/bookingController");
const { verifyToken, isAdmin } = require("../middleware/auth");

router.post("/", verifyToken, createBooking);
router.get("/my", verifyToken, getMyBookings);
router.put("/:id/cancel", verifyToken, cancelBooking);

// Admin only
router.get("/", verifyToken, isAdmin, getAllBookings);
router.put("/:id/confirm", verifyToken, isAdmin, confirmBooking);

module.exports = router;