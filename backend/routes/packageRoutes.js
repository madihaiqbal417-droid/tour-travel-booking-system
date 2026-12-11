const express = require("express");
const router = express.Router();
const { verifyToken, isAdmin } = require("../middleware/auth");
const { getPackages, getPackageById, createPackage } = require("../controllers/packageController");

router.get("/", getPackages);
router.get("/:id", getPackageById);
router.post("/", verifyToken, isAdmin, createPackage);

module.exports = router;