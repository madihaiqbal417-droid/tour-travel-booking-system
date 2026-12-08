const express = require("express");
const router = express.Router();
const { register, login, getMe } = require("../controllers/authController");
const { verifyToken, isAdmin } = require("../middleware/auth");

router.post("/register", register);
router.post("/login", login);
router.get("/me", verifyToken, getMe);

// temporary route to test the admin check (delete later)
router.get("/admin-test", verifyToken, isAdmin, (req, res) => {
  res.json({ message: "Welcome admin" });
});

module.exports = router;