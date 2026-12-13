const express = require("express");
const router = express.Router();
const { register, login, getMe } = require("../controllers/authController");
const { verifyToken, isAdmin } = require("../middleware/auth");
const { requireFields, validateRegister } = require("../middleware/validate");

router.post("/register", validateRegister, register);
router.post("/login", requireFields(["email", "password"]), login);
router.get("/me", verifyToken, getMe);

// temporary route to test the admin check (delete later)
router.get("/admin-test", verifyToken, isAdmin, (req, res) => {
  res.json({ message: "Welcome admin" });
});

module.exports = router;