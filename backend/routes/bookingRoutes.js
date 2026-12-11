const express = require("express");
const router = express.Router();
const { createBooking } = require("../controllers/bookingController");
const { verifyToken } = require("../middleware/auth");

// Only a logged-in user can create a booking
router.post("/", verifyToken, createBooking);

module.exports = router;