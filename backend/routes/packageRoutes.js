const express = require("express");
const router = express.Router();
const { verifyToken, isAdmin } = require("../middleware/auth");
const { getPackages, getPackageById, createPackage, updatePackage } = require("../controllers/packageController");

router.get("/", getPackages);
router.get("/:id", getPackageById);
router.post("/", verifyToken, isAdmin, createPackage);
router.put("/:id", verifyToken, isAdmin, updatePackage);

module.exports = router;