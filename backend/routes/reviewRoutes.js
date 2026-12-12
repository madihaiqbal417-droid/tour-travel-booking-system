const express = require("express");
const router = express.Router();
const { getReviews, createReview } = require("../controllers/reviewController");
const { verifyToken } = require("../middleware/auth");
const { requireFields } = require("../middleware/validate");

router.get("/:id/reviews", getReviews);
router.post("/:id/reviews", verifyToken, requireFields(["rating"]), createReview);

module.exports = router;