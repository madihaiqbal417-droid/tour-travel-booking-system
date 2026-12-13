const express = require("express");
const router = express.Router();
const { verifyToken, isAdmin } = require("../middleware/auth");
const { requireFields } = require("../middleware/validate");
const { validatePackage } = require("../middleware/validatePackage");
const {
  getPackages, getPackageById, createPackage, updatePackage, deletePackage
} = require("../controllers/packageController");

const packageFields = [
  "destination_id", "title", "description", "price",
  "duration_days", "start_date", "total_seats"
];

router.get("/", getPackages);
router.get("/:id", getPackageById);
router.post("/", verifyToken, isAdmin, requireFields(packageFields), validatePackage, createPackage);
router.put("/:id", verifyToken, isAdmin, requireFields(packageFields), validatePackage, updatePackage);
router.delete("/:id", verifyToken, isAdmin, deletePackage);

module.exports = router;