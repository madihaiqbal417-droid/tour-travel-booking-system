const express = require("express");
const router = express.Router();
const {
  getDestinations,
  getDestinationById,
  createDestination,
  updateDestination,
  deleteDestination,
} = require("../controllers/destinationController");
const { verifyToken, isAdmin } = require("../middleware/auth");
const uploadImage = require("../middleware/upload");

// Public routes
router.get("/", getDestinations);
router.get("/:id", getDestinationById);

// Admin-only routes (login first, then admin check, then image upload)
router.post("/", verifyToken, isAdmin, uploadImage, createDestination);
router.put("/:id", verifyToken, isAdmin, uploadImage, updateDestination);
router.delete("/:id", verifyToken, isAdmin, deleteDestination);

module.exports = router;